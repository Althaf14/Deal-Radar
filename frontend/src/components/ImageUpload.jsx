import React, { useState, useRef } from 'react';
import { Camera, X, Upload, CheckCircle } from 'lucide-react';

/**
 * ACADEMIC NOTE: Rendering Image Paths
 * When the backend returns a relative path (e.g., "/uploads/profiles/123.jpg"), 
 * we use it directly in the <img> tag's src attribute by prefixing it with the 
 * backend server's URL (http://localhost:5000). This keeps the database lightweight 
 * while allowing the client to fetch assets efficiently.
 */

const ImageUpload = ({ onUploadSuccess, currentImage, type = "profile", multiple = false }) => {
    const [previews, setPreviews] = useState([]);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadedPaths, setUploadedPaths] = useState(multiple ? [] : null);
    const fileInputRef = useRef(null);

    const backendUrl = "http://localhost:5000";

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setError('');
        setUploading(true);

        const newPaths = [];
        const newPreviews = [];

        try {
            const uploadService = (await import('../services/uploadService')).default;

            for (const file of files) {
                // Validate
                const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
                if (!allowedTypes.includes(file.type)) {
                    setError('Please select valid images (JPG, PNG)');
                    continue;
                }
                if (file.size > 5 * 1024 * 1024) {
                    setError('File size must be less than 5MB');
                    continue;
                }

                // Upload
                let response;
                if (type === "profile") response = await uploadService.uploadProfileImage(file);
                else if (type === "shop") response = await uploadService.uploadShopImage(file);
                else if (type === "deal") response = await uploadService.uploadDealImage(file);

                if (response?.filePath) {
                    newPaths.push(response.filePath);
                    
                    // Create preview
                    const reader = new FileReader();
                    const previewPromise = new Promise((resolve) => {
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(file);
                    });
                    newPreviews.push(await previewPromise);
                }
            }

            if (multiple) {
                const updatedPaths = [...(Array.isArray(uploadedPaths) ? uploadedPaths : []), ...newPaths];
                setUploadedPaths(updatedPaths);
                setPreviews(prev => [...prev, ...newPreviews]);
                onUploadSuccess(updatedPaths);
            } else {
                setUploadedPaths(newPaths[0]);
                setPreviews([newPreviews[0]]);
                onUploadSuccess(newPaths[0]);
            }
        } catch (err) {
            setError('Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index) => {
        if (!multiple) {
            setPreviews([]);
            setUploadedPaths(null);
            onUploadSuccess('');
            return;
        }
        const updatedPreviews = previews.filter((_, i) => i !== index);
        const updatedPaths = uploadedPaths.filter((_, i) => i !== index);
        setPreviews(updatedPreviews);
        setUploadedPaths(updatedPaths);
        onUploadSuccess(updatedPaths);
    };

    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: multiple ? 'repeat(auto-fill, minmax(100px, 1fr))' : '1fr', gap: '12px' }}>
                {previews.map((src, idx) => (
                    <div key={idx} style={{ 
                        position: 'relative', 
                        aspectRatio: type === "profile" ? '1/1' : '16/9',
                        borderRadius: type === "profile" ? '50%' : '12px',
                        overflow: 'hidden',
                        border: '2px solid #6366f1'
                    }}>
                        <img src={src} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button 
                            type="button"
                            onClick={() => removeImage(idx)}
                            style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}

                {(!multiple && previews.length === 0) || multiple ? (
                    <div 
                        onClick={() => fileInputRef.current.click()}
                        style={{ 
                            aspectRatio: type === "profile" ? '1/1' : '16/9',
                            borderRadius: type === "profile" ? '50%' : '12px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '2px dashed rgba(255, 255, 255, 0.1)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#94a3b8',
                            gap: '8px'
                        }}
                    >
                        {uploading ? (
                            <div style={{ width: '20px', height: '20px', border: '2px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        ) : (
                            <>
                                <Camera size={24} />
                                <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>Add {multiple ? 'Photos' : 'Photo'}</span>
                            </>
                        )}
                    </div>
                ) : null}
            </div>

            {currentImage && previews.length === 0 && !multiple && (
                <div style={{ marginTop: '10px', textAlign: 'center' }}>
                    <img src={`${backendUrl}${currentImage}`} alt="Current" style={{ width: '100px', height: '100px', borderRadius: type === "profile" ? '50%' : '12px', objectFit: 'cover' }} />
                    <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '5px' }}>Current Image</p>
                </div>
            )}

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
                accept="image/*"
                multiple={multiple}
            />

            {error && <p style={{ color: '#fb7185', fontSize: '12px', marginTop: '10px', textAlign: 'center' }}>{error}</p>}
            
            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default ImageUpload;
