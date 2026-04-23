import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import shopService from '../services/shopService';
import ImageUpload from '../components/ImageUpload';
import LocationPicker from '../components/LocationPicker';
import { Store, Tag, MapPin, Plus, ArrowLeft } from 'lucide-react';

const CreateShop = () => {
    const [formData, setFormData] = useState({
        name: '',
        categories: [],
        location: { lat: '', lng: '' },
        shopImage: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const CATEGORIES = [
        "All", "Electronics", "Fashion", "Grocery", "Home Decor", 
        "Health & Wellness", "Restaurant", "Food", "Services"
    ];

    const toggleCategory = (cat) => {
        setFormData(prev => {
            const current = prev.categories || [];
            if (current.includes(cat)) {
                return { ...prev, categories: current.filter(c => c !== cat) };
            }
            if (current.length >= 3) return prev; // Limit to 3
            return { ...prev, categories: [...current, cat] };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const categories = formData.categories || [];

        if (!formData.name || categories.length === 0 || !formData.location.lat) {
            setError('Missing required data: Please provide a name, at least one category, and pin your location.');
            setLoading(false);
            return;
        }

        try {
            await shopService.createShop({
                ...formData,
                category: categories, // Send as array
                location: {
                    lat: parseFloat(formData.location.lat),
                    lng: parseFloat(formData.location.lng)
                }
            });
            navigate('/shops');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create shop');
        } finally {
            setLoading(false);
        }
    };

    const handleImageSuccess = (path) => {
        setFormData(prev => ({ ...prev, shopImage: path }));
    };

    return (
        <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <ArrowLeft size={18} /> Back
            </button>

            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>Register Your Shop</h1>
            <p style={{ color: '#94a3b8', marginBottom: '32px' }}>Join the community and start reaching local customers.</p>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                <div className="glass" style={{ padding: '30px' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Shop Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Trendy Collections"
                            style={{ width: '100%', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: 'white' }}
                        />
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '12px', color: '#94a3b8', fontSize: '14px' }}>Categories (Select up to 3)</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => toggleCategory(cat)}
                                    style={{
                                        padding: '8px 16px',
                                        borderRadius: '20px',
                                        fontSize: '13px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        background: formData.categories.includes(cat) ? 'rgba(99, 102, 241, 0.2)' : 'rgba(15, 23, 42, 0.5)',
                                        border: `1px solid ${formData.categories.includes(cat) ? '#6366f1' : 'rgba(255, 255, 255, 0.1)'}`,
                                        color: formData.categories.includes(cat) ? '#818cf8' : '#94a3b8'
                                    }}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label style={{ color: '#94a3b8' }}>Pin Location on Map</label>
                            {formData.location.lat ? (
                                <span style={{ fontSize: '12px', color: '#22d3ee', fontWeight: '600' }}>
                                    Coords Locked: {Number(formData.location.lat).toFixed(4)}, {Number(formData.location.lng).toFixed(4)}
                                </span>
                            ) : (
                                <span style={{ fontSize: '12px', color: '#fb7185', fontWeight: '600' }}>
                                    * Location Required
                                </span>
                            )}
                        </div>
                        <LocationPicker
                            onLocationSelect={(lat, lng) => setFormData(prev => ({ ...prev, location: { lat, lng } }))}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Shop Banner</h3>
                        <ImageUpload type="shop" onUploadSuccess={handleImageSuccess} />
                    </div>

                    {error && <p style={{ color: '#fb7185', background: 'rgba(251, 113, 133, 0.1)', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            padding: '16px',
                            background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            fontSize: '16px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px'
                        }}
                    >
                        <Plus size={20} /> {loading ? 'Registering...' : 'Complete Registration'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateShop;
