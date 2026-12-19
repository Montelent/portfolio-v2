import type { Certificate, Project } from '../types';

const isHttpUrl = (value: string): boolean => {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
};

const isAssetUrl = (value: string): boolean => {
    if (value.startsWith('/')) return !value.startsWith('//');
    return isHttpUrl(value);
};

export const validateProjectContent = (project: Project): string | null => {
    if (!project.title.trim()) return 'Add a project title.';
    if (!project.category.trim()) return 'Choose a project category.';
    if (!project.desc.trim()) return 'Add a project description.';
    if (!project.image.trim() || !isAssetUrl(project.image.trim())) return 'Add a valid project image URL or upload an image.';
    if (project.url.trim() && !isHttpUrl(project.url.trim())) return 'The live project URL must start with http:// or https://.';
    if (project.githubUrl.trim() && !isHttpUrl(project.githubUrl.trim())) return 'The GitHub URL must start with http:// or https://.';
    if (project.videoUrl?.trim() && !isHttpUrl(project.videoUrl.trim())) return 'The video URL must start with http:// or https://.';
    return null;
};

export const validateCertificateContent = (certificate: Certificate): string | null => {
    if (!certificate.title.trim()) return 'Add a certificate title.';
    if (!certificate.issuer.trim()) return 'Add the issuing organization.';
    if (!certificate.date.trim()) return 'Add the issue date or year.';
    if (!certificate.imageUrl.trim() || !isAssetUrl(certificate.imageUrl.trim())) return 'Add a valid certificate image URL or upload an image.';
    if (certificate.link?.trim() && !isHttpUrl(certificate.link.trim())) return 'The verification link must start with http:// or https://.';
    return null;
};
