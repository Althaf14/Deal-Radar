'use client';

import { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaSave, FaStore, FaImage, FaPhone, FaLayerGroup, FaAlignLeft, FaGlobe } from 'react-icons/fa';

export default function ShopProfilePage() {
    const [shop, setShop] = useState({
        name: '',
        description: '',
        category: 'Food & Dining',
        address: '',
        latitude: '',
        longitude: '',
        phone: '',
        images: [] as string[]
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchShop();
    }, []);

    const fetchShop = async () => {
        try {
            const res = await fetch('/api/shop');
            const data = await res.json();
            if (res.ok && data.shop) {
                setShop({
                    ...data.shop,
                    latitude: data.shop.location.coordinates[1],
                    longitude: data.shop.location.coordinates[0],
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleGeoLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                setShop({
                    ...shop,
                    latitude: pos.coords.latitude.toString(),
                    longitude: pos.coords.longitude.toString()
                });
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');

        try {
            const res = await fetch('/api/shop', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(shop)
            });
            const data = await res.json();
            if (res.ok) {
                setMessage('Shop profile saved successfully!');
            } else {
                setMessage(data.message || 'Failed to save');
            }
        } catch (err) {
            setMessage('Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading your shop profile...</p>
            <style jsx>{`
                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    min-height: 60vh;
                    color: var(--text-secondary);
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(255,255,255,0.1);
                    border-radius: 50%;
                    border-top-color: var(--primary-color);
                    animation: spin 1s ease-in-out infinite;
                    margin-bottom: 20px;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );

    return (
        <div className="dashboard-page">
            <div className="header-section">
                <h1>Manage My Shop</h1>
                <p className="subtitle">Update your store details and location to be found by customers.</p>
            </div>

            {message && (
                <div className={`alert ${message.toLowerCase().includes('success') ? 'success' : 'error'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="shop-grid">
                {/* Left Column: Basic Details */}
                <div className="card form-section">
                    <div className="section-header">
                        <FaStore className="icon" />
                        <h2>Basic Information</h2>
                    </div>

                    <div className="form-group">
                        <label>
                            <FaStore className="label-icon" /> Shop Name
                        </label>
                        <input
                            type="text"
                            className="input"
                            value={shop.name}
                            onChange={e => setShop({ ...shop, name: e.target.value })}
                            required
                            placeholder="e.g. The Gourmet Kitchen"
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            <FaLayerGroup className="label-icon" /> Category
                        </label>
                        <select
                            className="input"
                            value={shop.category}
                            onChange={e => setShop({ ...shop, category: e.target.value })}
                        >
                            <option>Food & Dining</option>
                            <option>Fashion & Clothing</option>
                            <option>Electronics</option>
                            <option>Groceries</option>
                            <option>Services</option>
                            <option>Others</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <FaPhone className="label-icon" /> Contact Phone
                        </label>
                        <input
                            type="text"
                            className="input"
                            value={shop.phone}
                            onChange={e => setShop({ ...shop, phone: e.target.value })}
                            placeholder="+1 234 567 8900"
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            <FaAlignLeft className="label-icon" /> Description
                        </label>
                        <textarea
                            className="input textarea"
                            rows={5}
                            value={shop.description}
                            onChange={e => setShop({ ...shop, description: e.target.value })}
                            placeholder="Tell customers what distinguishes your shop..."
                        />
                    </div>
                </div>

                {/* Right Column: Location & Media */}
                <div className="right-column">
                    <div className="card form-section">
                        <div className="section-header">
                            <FaGlobe className="icon" />
                            <h2>Location & Address</h2>
                        </div>

                        <div className="form-group">
                            <label>Address</label>
                            <input
                                type="text"
                                className="input"
                                value={shop.address}
                                onChange={e => setShop({ ...shop, address: e.target.value })}
                                required
                                placeholder="Street, City, Zip Code"
                            />
                        </div>

                        <div className="location-box">
                            <div className="coords-row">
                                <div className="coord-item">
                                    <label>Latitude</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={shop.latitude}
                                        readOnly
                                        placeholder="0.0000"
                                        required
                                    />
                                </div>
                                <div className="coord-item">
                                    <label>Longitude</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={shop.longitude}
                                        readOnly
                                        placeholder="0.0000"
                                        required
                                    />
                                </div>
                            </div>
                            <button type="button" className="btn btn-outline full-width" onClick={handleGeoLocation}>
                                <FaMapMarkerAlt /> Detect My Location
                            </button>
                        </div>
                    </div>

                    <div className="card form-section">
                        <div className="section-header">
                            <FaImage className="icon" />
                            <h2>Shop Image</h2>
                        </div>

                        <div className="form-group">
                            <label>Image URL</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="https://example.com/shop-image.jpg"
                                value={shop.images[0] || ''}
                                onChange={(e) => setShop({ ...shop, images: [e.target.value] })}
                            />
                        </div>

                        <div className="image-preview">
                            {shop.images[0] ? (
                                <img src={shop.images[0]} alt="Shop Preview" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x200?text=Invalid+Image+URL')} />
                            ) : (
                                <div className="placeholder-preview">
                                    <FaImage />
                                    <span>No image selected</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary save-btn" disabled={saving}>
                        <FaSave /> {saving ? 'Saving Changes...' : 'Save Profile'}
                    </button>
                </div>
            </form>

            <style jsx>{`
                .dashboard-page {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 40px 20px;
                }
                
                .header-section {
                    margin-bottom: 40px;
                }
                
                .subtitle {
                    color: var(--text-secondary);
                    font-size: 1.1rem;
                    margin-top: 10px;
                }

                .shop-grid {
                    display: grid;
                    grid-template-columns: 1.5fr 1fr;
                    gap: 30px;
                }

                @media (max-width: 900px) {
                    .shop-grid {
                        grid-template-columns: 1fr;
                    }
                }

                .form-section {
                    height: fit-content;
                    position: relative;
                    overflow: hidden;
                }

                .section-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 25px;
                    padding-bottom: 15px;
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                }
                
                .section-header h2 {
                    font-size: 1.2rem;
                    color: var(--text-primary);
                }
                
                .section-header .icon {
                    color: var(--primary-light);
                    font-size: 1.2rem;
                }

                .form-group {
                    margin-bottom: 20px;
                }

                .form-group label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 8px;
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                    font-weight: 500;
                }
                
                .label-icon {
                    color: var(--primary-light);
                    opacity: 0.8;
                }

                .location-box {
                    background: rgba(0,0,0,0.2);
                    padding: 15px;
                    border-radius: var(--radius);
                    border: 1px dashed rgba(255,255,255,0.1);
                }

                .coords-row {
                    display: flex;
                    gap: 15px;
                    margin-bottom: 15px;
                }
                
                .coord-item {
                    flex: 1;
                }
                
                .full-width {
                    width: 100%;
                }

                .image-preview {
                    width: 100%;
                    height: 200px;
                    background: rgba(0,0,0,0.3);
                    border-radius: var(--radius);
                    overflow: hidden;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid rgba(255,255,255,0.05);
                }

                .image-preview img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .placeholder-preview {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 10px;
                    color: var(--text-secondary);
                    opacity: 0.5;
                }

                .placeholder-preview svg {
                    font-size: 2rem;
                }

                .alert {
                    padding: 15px 20px;
                    border-radius: var(--radius);
                    margin-bottom: 30px;
                    font-weight: 500;
                    display: flex;
                    align-items: center;
                }

                .alert.success {
                    background: rgba(16, 185, 129, 0.1);
                    color: #10b981;
                    border: 1px solid rgba(16, 185, 129, 0.2);
                }

                .alert.error {
                    background: rgba(239, 68, 68, 0.1);
                    color: #ef4444;
                    border: 1px solid rgba(239, 68, 68, 0.2);
                }

                .save-btn {
                    width: 100%;
                    margin-top: 20px;
                    padding: 15px;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                }
                
                .textarea {
                    resize: vertical;
                    min-height: 120px;
                }
            `}</style>
        </div>
    );
}
