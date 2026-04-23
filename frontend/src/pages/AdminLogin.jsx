import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { ShieldCheck, Mail, Lock, AlertTriangle } from 'lucide-react';

const AdminLogin = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = await authService.login(formData);
            if (data.role !== 'admin') {
                setError('Access Denied — this portal is for administrators only.');
                setLoading(false);
                return;
            }
            login(data);
            navigate('/admin');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #0f0c29, #1a1a3e, #0f0c29)',
            padding: '20px',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Decorative glowing orbs */}
            <div style={{
                position: 'absolute', top: '-120px', left: '-120px',
                width: '400px', height: '400px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(245,158,11,0.2), transparent 70%)',
                pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '-120px', right: '-120px',
                width: '400px', height: '400px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(239,68,68,0.15), transparent 70%)',
                pointerEvents: 'none',
            }} />

            <div style={{
                background: 'rgba(15, 23, 42, 0.85)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '24px',
                padding: '48px 40px',
                width: '100%',
                maxWidth: '440px',
                boxShadow: '0 0 40px rgba(245, 158, 11, 0.15), 0 20px 60px rgba(0,0,0,0.5)',
                position: 'relative',
                zIndex: 1,
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                        width: '72px', height: '72px', borderRadius: '20px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 20px',
                        boxShadow: '0 0 30px rgba(245,158,11,0.4)',
                    }}>
                        <ShieldCheck color="white" size={36} />
                    </div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'white', margin: '0 0 6px' }}>
                        Admin Portal
                    </h1>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                        Restricted access — authorized personnel only
                    </p>
                </div>

                {/* Error Banner */}
                {error && (
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        color: '#fca5a5', background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239,68,68,0.3)',
                        padding: '12px 16px', borderRadius: '12px',
                        marginBottom: '20px', fontSize: '14px',
                    }}>
                        <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Email */}
                    <div style={{ position: 'relative', marginBottom: '16px' }}>
                        <Mail style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} size={18} />
                        <input
                            id="admin-email"
                            type="email"
                            placeholder="Admin email address"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            disabled={loading}
                            style={{
                                width: '100%', padding: '13px 13px 13px 44px',
                                background: 'rgba(15, 23, 42, 0.6)',
                                border: '1px solid rgba(245, 158, 11, 0.25)',
                                borderRadius: '12px', color: 'white',
                                fontSize: '15px', boxSizing: 'border-box',
                                outline: 'none',
                            }}
                        />
                    </div>

                    {/* Password */}
                    <div style={{ position: 'relative', marginBottom: '24px' }}>
                        <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} size={18} />
                        <input
                            id="admin-password"
                            type="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                            disabled={loading}
                            style={{
                                width: '100%', padding: '13px 13px 13px 44px',
                                background: 'rgba(15, 23, 42, 0.6)',
                                border: '1px solid rgba(245, 158, 11, 0.25)',
                                borderRadius: '12px', color: 'white',
                                fontSize: '15px', boxSizing: 'border-box',
                                outline: 'none',
                            }}
                        />
                    </div>

                    <button
                        id="admin-login-btn"
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%', padding: '14px',
                            background: loading
                                ? 'rgba(245,158,11,0.5)'
                                : 'linear-gradient(90deg, #f59e0b, #ef4444)',
                            color: 'white', border: 'none', borderRadius: '12px',
                            fontSize: '16px', fontWeight: '700',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            boxShadow: '0 4px 20px rgba(245,158,11,0.3)',
                            transition: 'all 0.2s ease',
                            letterSpacing: '0.5px',
                        }}
                    >
                        {loading ? 'Authenticating...' : '🔐 Sign In to Admin Panel'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '24px', color: '#475569', fontSize: '13px' }}>
                    Not an admin?{' '}
                    <a href="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: '600' }}>
                        Back to User Login
                    </a>
                </p>
            </div>
        </div>
    );
};

export default AdminLogin;
