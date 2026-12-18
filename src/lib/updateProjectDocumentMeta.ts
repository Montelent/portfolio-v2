import type { Project, SiteConfig } from '../types';

const setMeta = (key: string, value: string, attribute: 'name' | 'property' = 'name') => {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }
    element.content = value;
};

const setCanonical = (url: string) => {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
    }
    link.href = url;
};

const safeImageUrl = (value?: string) => {
    if (!value) return undefined;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
    } catch {
        return undefined;
    }
};

/** Updates metadata and structured data for a public project detail route. */
export function updateProjectDocumentMeta(project: Project, siteConfig: SiteConfig) {
    const siteName = siteConfig.name?.trim() || 'Portfolio';
    const title = `${project.title} | ${siteName}`;
    const description = (project.desc || `Explore ${project.title}, a project by ${siteName}.`)
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300);
    const configuredBase = siteConfig.siteUrl?.trim() || window.location.origin;
    let baseUrl = window.location.origin;
    try {
        const parsedBase = new URL(configuredBase);
        if (parsedBase.protocol === 'https:' || parsedBase.protocol === 'http:') {
            baseUrl = parsedBase.origin;
        }
    } catch {
        // Fall back to the current origin if the editable site URL is malformed.
    }
    const canonical = new URL(`/project/${encodeURIComponent(project.id)}`, baseUrl).href;
    const image = safeImageUrl(project.image) || safeImageUrl(siteConfig.ogImage) || safeImageUrl(siteConfig.profileImage);

    document.title = title;
    setMeta('description', description);
    setMeta('robots', 'index, follow');
    setMeta('author', siteName);
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:type', 'article', 'property');
    setMeta('og:url', canonical, 'property');
    setMeta('og:site_name', siteConfig.navbarName || siteName, 'property');
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);

    if (image) {
        setMeta('og:image', image, 'property');
        setMeta('og:image:alt', `${project.title} project preview`, 'property');
        setMeta('twitter:image', image);
    }

    setCanonical(canonical);

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.title,
        description,
        url: canonical,
        ...(image ? { image } : {}),
        ...(project.year ? { dateCreated: project.year } : {}),
        ...(project.category ? { genre: project.category } : {}),
        ...(project.technologies?.length ? { keywords: project.technologies.join(', ') } : {}),
        creator: { '@type': 'Person', name: siteName, url: new URL('/', baseUrl).href },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        ...(safeImageUrl(project.url) ? { sameAs: project.url } : {}),
    };

    let script = document.getElementById('project-jsonld') as HTMLScriptElement | null;
    if (!script) {
        script = document.createElement('script');
        script.id = 'project-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
}
