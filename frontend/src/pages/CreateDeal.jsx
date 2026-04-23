import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import ImageUpload from '../components/ImageUpload';
import { Tag, Calendar, Percent, Plus, ArrowLeft } from 'lucide-react';

const CreateDeal = () => {
    const { shopId } = useParams();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        discountPercentage: '',
        startDate: '',
        endDate: '',
        dealImage: '',
        type: 'shop',
        productName: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (new Date(formData.endDate) <= new Date(formData.startDate)) {
            setError('The end date must be after the start date.');
            setLoading(false);
            return;
        }

        try {
            await api.post('/deals', { ...formData, shopId });
            navigate(`/shops/${shopId}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create deal');
        } finally {
            setLoading(false);
        }
    };

    const handleImageSuccess = (paths) => {
        setFormData(prev => ({ 
            ...prev, 
            dealImages: paths,
            dealImage: paths.length > 0 ? paths[0] : '' 
        }));
    };

    return (
        <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <ArrowLeft size={18} /> Back
            </button>

            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>Launch New Deal</h1>
            <p style={{ color: '#94a3b8', marginBottom: '32px' }}>Attract more customers with limited-time offers.</p>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                <div className="glass" style={{ padding: '30px' }}>
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '12px', color: '#94a3b8', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>Offer Type</label>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button 
                                type="button"
                                onClick={() => setFormData({ ...formData, type: 'shop', productName: '' })}
                                style={{ 
                                    flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid',
                                    background: formData.type === 'shop' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(15, 23, 42, 0.5)',
                                    borderColor: formData.type === 'shop' ? '#6366f1' : 'rgba(255, 255, 255, 0.1)',
                                    color: formData.type === 'shop' ? 'white' : '#94a3b8',
                                    cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s'
                                }}
                            >
                                Store-wide Offer
                            </button>
                            <button 
                                type="button"
                                onClick={() => setFormData({ ...formData, type: 'product' })}
                                style={{ 
                                    flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid',
                                    background: formData.type === 'product' ? 'rgba(34, 211, 238, 0.2)' : 'rgba(15, 23, 42, 0.5)',
                                    borderColor: formData.type === 'product' ? '#22d3ee' : 'rgba(255, 255, 255, 0.1)',
                                    color: formData.type === 'product' ? 'white' : '#94a3b8',
                                    cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s'
                                }}
                            >
                                Product Deal
                            </button>
                        </div>
                    </div>

                    {formData.type === 'product' && (
                        <div style={{ marginBottom: '20px' }} className="animate-in">
                            <label style={{ display: 'block', marginBottom: '8px', color: '#22d3ee', fontWeight: '600' }}>Product Name</label>
                            <input
                                type="text"
                                value={formData.productName}
                                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                                placeholder="e.g. iPhone 15 Pro"
                                style={{ width: '100%', padding: '12px', background: 'rgba(34, 211, 238, 0.05)', border: '1px solid rgba(34, 211, 238, 0.2)', borderRadius: '12px', color: 'white' }}
                                required={formData.type === 'product'}
                            />
                        </div>
                    )}

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Deal Title / Heading</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder={formData.type === 'shop' ? "e.g. Weekend Clearance" : "e.g. 10% Off on Electronics"}
                            style={{ width: '100%', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: 'white' }}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Discount (%)</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="number"
                                value={formData.discountPercentage}
                                onChange={(e) => setFormData({ ...formData, discountPercentage: e.target.value })}
                                placeholder="e.g. 25"
                                style={{ width: '100%', padding: '12px 12px 12px 40px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: 'white' }}
                                required
                            />
                            <Percent size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#6366f1' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Start Date</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                style={{ width: '100%', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: 'white' }}
                                required
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>End Date</label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                style={{ width: '100%', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: 'white' }}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows="3"
                            style={{ width: '100%', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', color: 'white', resize: 'none' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Promo Images</h3>
                        <ImageUpload type="deal" onUploadSuccess={handleImageSuccess} multiple={true} />
                    </div>

                    {error && <p style={{ color: '#fb7185', background: 'rgba(251, 113, 133, 0.1)', padding: '12px', borderRadius: '10px', textAlign: 'center' }}>{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            padding: '16px',
                            background: 'linear-gradient(90deg, #6366f1, #22d3ee)',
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
                        <Plus size={20} /> {loading ? 'Launching...' : 'Activate Deal'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateDeal;
