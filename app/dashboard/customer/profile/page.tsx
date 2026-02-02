'use client';

import { useState, useEffect } from 'react';
import { FaUser, FaSave, FaEnvelope, FaIdBadge } from 'react-icons/fa';

export default function CustomerProfilePage() {
    const [user, setUser] = useState({
        name: '',
        email: '',
        role: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await fetch('/api/user/profile');
            if (res.ok) {
                const data = await res.json();
                setUser(data.user);
            }
        } catch (err) {
            console.error('Failed to fetch profile', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');

        try {
            const res = await fetch('/api/user/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: user.name })
            });
            const data = await res.json();

            if (res.ok) {
                setMessage('Profile updated successfully!');
                setUser(prev => ({ ...prev, ...data.user }));
            } else {
                setMessage(data.message || 'Failed to update profile');
            }
        } catch (err) {
            setMessage('Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    // Generate initials for avatar
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading profile...</p>
            <style jsx>{`
                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    min-height: 50vh;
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
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );

    return (
        <div className="profile-page">
            <div className="page-header">
                <h1>My Profile</h1>
                <p>Manage your personal information and account settings.</p>
            </div>

            {message && (
                <div className={`alert ${message.toLowerCase().includes('success') ? 'success' : 'error'}`}>
                    {message}
                </div>
            )}

            <div className="profile-grid">
                {/* Left Column: Avatar Card */}
                <div className="card avatar-card">
                    <div className="avatar">
                        {getInitials(user.name || 'User')}
                    </div>
                    <h2>{user.name}</h2>
                    <span className="role-badge">{user.role}</span>
                    <p className="join-date">Member since 2026</p>
                </div>

                {/* Right Column: Edit Form */}
                <div className="card form-card">
                    <div className="section-header">
                        <FaUser className="icon" />
                        <h3>Account Details</h3>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>
                                <FaIdBadge className="label-icon" /> Full Name
                            </label>
                            <input
                                type="text"
                                className="input"
                                value={user.name}
                                onChange={e => setUser({ ...user, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                <FaEnvelope className="label-icon" /> Email Address
                            </label>
                            <input
                                type="email"
                                className="input disabled"
                                value={user.email}
                                readOnly
                                disabled
                            />
                            <span className="helper-text">Email cannot be changed directly.</span>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                <FaSave /> {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <style jsx>{`
                .profile-page {
                    max-width: 1000px;
                    margin: 0 auto;
                    padding: 40px 20px;
                }
                
                .page-header {
                    margin-bottom: 40px;
                }
                
                .page-header p {
                    color: var(--text-secondary);
                    margin-top: 5px;
                }

                .profile-grid {
                    display: grid;
                    grid-template-columns: 300px 1fr;
                    gap: 30px;
                }

                @media (max-width: 768px) {
                    .profile-grid {
                        grid-template-columns: 1fr;
                    }
                }

                .avatar-card {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    padding: 40px 20px;
                    height: fit-content;
                }

                .avatar {
                    width: 120px;
                    height: 120px;
                    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 3rem;
                    font-weight: 700;
                    color: white;
                    margin-bottom: 20px;
                    box-shadow: 0 10px 25px rgba(139, 92, 246, 0.3);
                    border: 4px solid rgba(255,255,255,0.1);
                }

                .avatar-card h2 {
                    margin-bottom: 10px;
                    font-size: 1.5rem;
                }

                .role-badge {
                    background: rgba(139, 92, 246, 0.1);
                    color: var(--primary-light);
                    padding: 5px 12px;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    font-weight: 600;
                    margin-bottom: 15px;
                    border: 1px solid rgba(139, 92, 246, 0.2);
                }

                .join-date {
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                }

                .section-header {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 25px;
                    padding-bottom: 15px;
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                }
                
                .section-header .icon {
                    color: var(--primary-light);
                }

                .form-group {
                    margin-bottom: 25px;
                }

                .form-group label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 10px;
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                }
                
                .label-icon {
                    color: var(--primary-light);
                    opacity: 0.7;
                }

                .input.disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    background: rgba(0,0,0,0.2);
                }

                .helper-text {
                    display: block;
                    font-size: 0.8rem;
                    color: var(--text-secondary);
                    margin-top: 8px;
                    font-style: italic;
                }

                .form-actions {
                    margin-top: 30px;
                    display: flex;
                    justify-content: flex-end;
                }

                .alert {
                    padding: 15px 20px;
                    border-radius: var(--radius);
                    margin-bottom: 30px;
                    font-weight: 500;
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
            `}</style>
        </div>
    );
}
