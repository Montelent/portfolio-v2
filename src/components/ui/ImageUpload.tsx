import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { UploadCloud, X, Loader2, Image as ImageIcon, Maximize } from 'lucide-react';
import { cloudinaryCloudName } from '../../config/firebase';
import { optimizeImageUrl } from '../../lib/optimizeImageUrl';

interface CloudinaryUploadResponse {
    secure_url?: string;
    error?: { message?: string };
}

interface ImageUploadProps {
    value: string;
    onChange: (url: string) => void;
    className?: string;
    uploadPreset?: string;
}

export const ImageUpload = ({ value, onChange, className = '', uploadPreset }: ImageUploadProps) => {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const isDocument = uploadPreset === 'documents';
        const allowedTypes = isDocument
            ? ['application/pdf']
            : ['image/jpeg', 'image/png', 'image/webp'];
        const maxFileSize = isDocument ? 10 * 1024 * 1024 : 5 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {
            setError(isDocument ? 'Please select a PDF document.' : 'Please select a JPG, PNG, or WEBP image.');
            e.target.value = '';
            return;
        }

        if (file.size > maxFileSize) {
            setError(isDocument ? 'PDF size must not exceed 10MB.' : 'Image size must not exceed 5MB.');
            e.target.value = '';
            return;
        }

        // Runtime configuration is used on Cloudflare Workers; other hosts fall back to Vite env.
        const cloudName = cloudinaryCloudName;

        if (!cloudName || !/^[a-zA-Z0-9_-]+$/.test(cloudName)) {
            setError("Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME in the hosting environment.");
            return;
        }

        if (!uploadPreset) {
            setError("No upload preset specified for this image.");
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);


        try {
            const endpointType = uploadPreset === 'documents' ? 'auto' : 'image';
            const data = await new Promise<CloudinaryUploadResponse>((resolve, reject) => {
                const request = new XMLHttpRequest();
                request.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/${endpointType}/upload`);
                request.upload.addEventListener('progress', (event) => {
                    if (event.lengthComputable) setUploadProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
                });
                request.addEventListener('load', () => {
                    let payload: CloudinaryUploadResponse = {};
                    try { payload = JSON.parse(request.responseText) as CloudinaryUploadResponse; } catch { /* handled below */ }
                    if (request.status >= 200 && request.status < 300) resolve(payload);
                    else reject(new Error(payload.error?.message || 'Cloudinary upload failed. Please try again.'));
                });
                request.addEventListener('error', () => reject(new Error('Network error while uploading. Check your connection and try again.')));
                request.addEventListener('abort', () => reject(new Error('Upload was cancelled.')));
                request.send(formData);
            });
            setUploadProgress(100);

            const uploadedUrl = typeof data.secure_url === 'string' ? data.secure_url : '';
            const parsedUrl = uploadedUrl ? new URL(uploadedUrl) : null;
            if (!parsedUrl || parsedUrl.protocol !== 'https:' || !(parsedUrl.hostname === 'cloudinary.com' || parsedUrl.hostname.endsWith('.cloudinary.com'))) {
                throw new Error('Cloudinary returned an invalid upload URL.');
            }
            onChange(parsedUrl.toString());
        } catch (err: unknown) {
            console.error('Upload Error:', err);
            setError(err instanceof Error ? err.message : 'Error uploading to Cloudinary');
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
            if (fileInputRef.current) {
                fileInputRef.current.value = ''; // Reset input
            }
        }
    };

    return (
        <div className={`space-y-3 ${className}`}>
            {value ? (
                <div className="relative group rounded-xl overflow-hidden border border-white/10 bg-[#09090b] w-full max-w-[280px]">
                    {uploadPreset === 'documents' && value.endsWith('.pdf') ? (
                        <div className="w-full h-[160px] flex flex-col items-center justify-center bg-gray-800 text-gray-300 gap-2">
                            <span className="font-bold text-lg">PDF Document</span>
                            <span className="text-xs truncate px-4">{value.split('/').pop()}</span>
                        </div>
                    ) : (
                        <img src={optimizeImageUrl(value, 560)} alt="Uploaded preview" loading="lazy" decoding="async" width={560} height={360} className="w-full h-auto object-contain max-h-[160px]" />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
                        <button
                            type="button"
                            onClick={() => setIsFullscreen(true)}
                            disabled={isUploading}
                            className="bg-gray-600/80 hover:bg-gray-500 text-white p-2 rounded-lg transition-colors"
                            title="View Larger"
                        >
                            <Maximize size={16} />
                        </button>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg transition-colors"
                            title="Replace Image"
                        >
                            <UploadCloud size={16} />
                        </button>
                        <button
                            type="button"
                            onClick={() => onChange('')}
                            disabled={isUploading}
                            className="bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-lg transition-colors"
                            title="Remove Image"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    onClick={() => { if (!isUploading) fileInputRef.current?.click(); }}
                    className={`border-2 border-dashed border-white/10 hover:border-blue-500/50 rounded-xl p-8 bg-[#09090b] text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-3 ${isUploading ? "cursor-wait opacity-70" : ""} group`}
                >
                    <div className="p-3 bg-white/5 group-hover:bg-blue-500/10 rounded-full transition-colors text-gray-400 group-hover:text-blue-400">
                        {isUploading ? <Loader2 size={24} className="animate-spin" /> : <ImageIcon size={24} />}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-300">
                            {isUploading ? 'Uploading to Cloudinary...' : 'Click to upload image'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            {uploadPreset === 'documents' ? 'PDF up to 10MB' : 'PNG, JPG, WEBP up to 5MB'}
                        </p>
                    </div>
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept={uploadPreset === 'documents' ? 'application/pdf' : 'image/jpeg,image/png,image/webp'}
                disabled={isUploading}
                onChange={handleUpload}
                className="hidden"
            />

            {isUploading && <div className="space-y-1" role="status" aria-live="polite"><div className="flex justify-between text-xs text-gray-400"><span>Uploading to Cloudinary…</span><span>{uploadProgress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress}><div className="h-full rounded-full bg-blue-500 transition-[width] duration-150" style={{ width: `${uploadProgress}%` }} /></div></div>}
            {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

            {/* Fallback to manual URL entry just in case */}
            <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-500 shrink-0">Or paste URL:</span>
                <input
                    type="url"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded text-xs px-2 py-1 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="https://..."
                />
            </div>
            {/* Fullscreen Modal Image Viewer */}
            {isFullscreen && value && typeof document !== 'undefined' && createPortal(
                <div
                    className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
                    onClick={() => setIsFullscreen(false)}
                >
                    <button
                        className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); setIsFullscreen(false); }}
                        title="Close"
                    >
                        <X size={24} />
                    </button>
                    <img
                        src={optimizeImageUrl(value, 1800)}
                        alt="Full screen preview"
                        decoding="async"
                        className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] cursor-default"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>,
                document.body
            )}
        </div>
    );
};
