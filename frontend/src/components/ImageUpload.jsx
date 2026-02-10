import React, { useState, useRef } from 'react';
import { Camera, X, Upload, CheckCircle } from 'lucide-react';

/**
 * ACADEMIC NOTE: Rendering Image Paths
 * When the backend returns a relative path (e.g., "/uploads/profiles/123.jpg"), 
 * we use it directly in the <img> tag's src attribute by prefixing it with the 
 * backend server's URL (http://localhost:5000). This keeps the database lightweight 
 * while allowing the client to fetch assets efficiently.
 */

const ImageUpload = ({ onUploadSuccess, currentImage, type = "profile" }) => {
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef(null);

    const backendUrl = "http://localhost:5000";

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setError('');
        setSuccess(false);

        if (!file) return;

        // Validate type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            setError('Please select a valid image (JPG, PNG)');
            return;
        }

        // Validate size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('File size must be less than 5MB');
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleUpload = async () => {
        const file = fileInputRef.current.files[0];
        if (!file) return;

        setLoading(true);
        setError('');

        try {
            // Import dynamically to avoid circular dependencies if any
            const uploadService = (await import('../services/uploadService')).default;

            let response;
            if (type === "profile") response = await uploadService.uploadProfileImage(file);
            else if (type === "shop") response = await uploadService.uploadShopImage(file);
            else if (type === "deal") response = await uploadService.uploadDealImage(file);

            setSuccess(true);
            onUploadSuccess(response.filePath);
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed');
        } finally {
            setLoading(false);
        }
    };

    const containerStyle = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '15px',
        width: '100%'
    };

    const previewBoxStyle = {
        width: type === "profile" ? "120px" : "100%",
        height: type === "profile" ? "120px" : "200px",
        borderRadius: type === "profile" ? "50%" : "16px",
        background: 'rgba(255, 255, 255, 0.05)',
        border: '2px dashed rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden'
    };

    const imgPath = preview || (currentImage ? `${backendUrl}${currentImage}` : null);

    return (
        <div style={containerStyle}>
            <div style={previewBoxStyle} onClick={() => fileInputRef.current.click()}>
                {imgPath ? (
                    <img src={imgPath} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                    <Camera size={32} color="#64748b" />
                )}
                <div style={{ position: 'absolute', bottom: '0', background: 'rgba(0,0,0,0.5)', width: '100%', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Upload size={14} color="white" />
                </div>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
                accept="image/*"
            />

            {error && <p style={{ color: '#fb7185', fontSize: '13px' }}>{error}</p>}

            {preview && !success && !loading && (
                <button
                    type="button"
                    onClick={handleUpload}
                    style={{
                        background: '#6366f1',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    Confirm Upload
                </button>
            )}

            {loading && <p style={{ color: '#6366f1', fontSize: '13px' }}>Uploading...</p>}

            {success && (
                <div style={{ color: '#4ade80', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <CheckCircle size={14} /> Uploaded Successfully
                </div>
            )}
        </div>
    );
};

export default ImageUpload;
