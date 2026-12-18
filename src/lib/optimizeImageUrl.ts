/**
 * Add Cloudinary's automatic format and quality negotiation to public image URLs.
 * Non-Cloudinary URLs and non-image Cloudinary resources are returned unchanged.
 * The source URL remains the canonical value stored in Firestore.
 */
export function optimizeImageUrl(source: string | undefined, width: number): string {
    if (!source) return '';

    try {
        const url = new URL(source);
        if (
            url.hostname !== 'res.cloudinary.com' ||
            !url.pathname.includes('/image/upload/')
        ) {
            return source;
        }

        const safeWidth = Math.max(64, Math.min(2400, Math.round(width)));
        url.pathname = url.pathname.replace(
            '/image/upload/',
            `/image/upload/f_auto,q_auto,w_${safeWidth}/`,
        );
        return url.toString();
    } catch {
        return source;
    }
}
