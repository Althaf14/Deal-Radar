import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';
import { toast } from 'sonner';
import ImageUpload from '../components/ImageUpload';
import { UserPlus, Mail, Lock, User, MapPin, Navigation } from 'lucide-react';

import { reverseGeocode } from '../utils/geocoding';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'customer',
        lat: '',
        lng: '',
        profileImage: ''
    });
    const [displayAddress, setDisplayAddress] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(false);

    const navigate = useNavigate();

    // Automatic geolocation request on mount
    useEffect(() => {
        handleDetectLocation();
    }, []);

    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser');
            return;
        }

        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setFormData(prev => ({
                    ...prev,
                    lat: latitude.toFixed(6),
                    lng: longitude.toFixed(6)
                }));
                
                // Fetch human-readable address
                const address = await reverseGeocode(latitude, longitude);
                setDisplayAddress(address);
                
                setLocating(false);
                setError('');
            },
            (err) => {
                console.error(err);
                setError('Location access denied. Please allow location access for better recommendations.');
                setLocating(false);
            }
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.name || !formData.email || !formData.password) {
            setError('Please fill in all required fields');
            return;
        }

        // Strict Password Rule: min 6 chars, at least one special character
        const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>]).{6,}$/;
        if (!passwordRegex.test(formData.password)) {
            setError('Password must be at least 6 characters and include a special character (!@#$%^&* etc.)');
            return;
        }

        const submitData = {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role,
            profileImage: formData.profileImage || undefined,
            location: formData.lat && formData.lng ? {
                lat: parseFloat(formData.lat),
                lng: parseFloat(formData.lng)
            } : undefined
        };

        setLoading(true);
        try {
            await authService.register(submitData);
            toast.success('Registration successful! Redirecting to login...');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please check your details.');
        } finally {
            setLoading(false);
        }
    };

    const inputGroupStyle = {
        position: 'relative',
        marginBottom: '15px'
    };

    const iconStyle = {
        position: 'absolute',
        left: '12px',
        top: '11px',
        color: '#64748b'
    };

    const inputStyle = {
        width: '100%',
        padding: '11px 12px 11px 42px',
        background: 'rgba(15, 23, 42, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        color: 'white',
        fontSize: '14px'
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '85vh', padding: '40px 20px' }}>
            <div className="glass" style={{ padding: '40px', width: '100%', maxWidth: '440px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)', width: '60px', height: '60px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <UserPlus color="white" size={32} />
                    </div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '700' }}>Create Account</h1>
                    <p style={{ color: '#94a3b8' }}>Join the smart shopping revolution</p>
                </div>

                {error && <p style={{ color: '#fb7185', background: 'rgba(251, 113, 133, 0.1)', padding: '12px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', textAlign: 'center' }}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '12px' }}>Profile Picture (Optional)</p>
                        <ImageUpload
                            type="profile"
                            currentImage={formData.profileImage}
                            onUploadSuccess={(path) => setFormData(prev => ({ ...prev, profileImage: path }))}
                        />
                    </div>

                    <div style={inputGroupStyle}>
                        <User style={iconStyle} size={18} />
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            style={inputStyle}
                        />
                    </div>
                    <div style={inputGroupStyle}>
                        <Mail style={iconStyle} size={18} />
                        <input
                            type="email"
                            placeholder="Email address"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            style={inputStyle}
                        />
                    </div>
                    <div style={inputGroupStyle}>
                        <Lock style={iconStyle} size={18} />
                        <input
                            type="password"
                            placeholder="Create Password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                            style={inputStyle}
                        />
                        <p style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', marginLeft: '4px' }}>
                            Min 6 chars + at least one special character (!@# etc.)
                        </p>
                    </div>

                    <div style={inputGroupStyle}>
                        <MapPin style={iconStyle} size={18} />
                        <input
                            type="text"
                            placeholder={locating ? "Fetching address..." : "Location Name"}
                            value={displayAddress}
                            readOnly
                            style={{ 
                                ...inputStyle, 
                                cursor: 'not-allowed',
                                color: displayAddress ? '#fff' : '#64748b',
                                border: displayAddress ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)'
                            }}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleDetectLocation}
                        disabled={locating}
                        style={{
                            width: '100%',
                            marginBottom: '20px',
                            background: 'rgba(34, 211, 238, 0.1)',
                            border: '1px solid rgba(34, 211, 238, 0.2)',
                            color: '#22d3ee',
                            padding: '10px',
                            borderRadius: '12px',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                        }}
                    >
                        <Navigation size={14} className={locating ? 'animate-spin' : ''} />
                        {locating ? 'Accessing Location...' : 'Auto-Detect Location'}
                    </button>

                    <div style={{ marginBottom: '20px' }}>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            style={{ ...inputStyle, paddingLeft: '16px', cursor: 'pointer' }}
                        >
                            <option value="customer">I want to Shop</option>
                            <option value="shop">I am a Shop Owner</option>
                        </select>
                    </div>

                    <button type="submit" disabled={loading} style={{
                        width: '100%',
                        padding: '14px',
                        background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)'
                    }}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '20px', color: '#94a3b8', fontSize: '14px' }}>
                    Already member? <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: '600' }}>Login here</Link>
                </p>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                .animate-spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
};

export default Register;
