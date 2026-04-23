import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getImageUrl } from '../config';
import { 
    User, Mail, Shield, Camera, Loader2, AlertCircle, 
    MapPin, Trash2, Heart, Star, ArrowRight, Tag, Activity, HelpCircle 
} from 'lucide-react';
import { useConfirm } from '../context/ConfirmContext';
import { toast } from 'sonner';
import reviewService from '../services/reviewService';
import { reverseGeocode } from '../utils/geocoding';
import LocationPickerModal from '../components/LocationPickerModal';

/**
 * ACADEMIC NOTE: Why Blank Screens Happen
 * Blank screens in React often occur due to:
 * 1. Rendering 'null' during async data fetching without a fallback.
 * 2. Unhandled errors in the render cycle (e.g., trying to read properties of undefined).
 * 3. Implicitly blocking the render tree (e.g., waiting for auth context without a loading state).
 * 
 * FIX: We implement an "Always-Render" pattern with early returns for Loading and Auth states.
 */

const Profile = () => {
    const { user, login } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'overview';
    const confirm = useConfirm();
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Location UI State
    const [displayAddress, setDisplayAddress] = useState('Fetching location...');
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
    const [userReviews, setUserReviews] = useState([]);

    // Explicit loading state for initial mount (auth check)
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    useEffect(() => {
        // Mock a short delay to allow AuthContext to finish its async task
        const timer = setTimeout(() => setIsInitialLoad(false), 1000);

        // Fetch latest profile data to ensure wishlist is populated
        const fetchLatestProfile = async () => {
            try {
                const res = await api.get('/auth/profile');
                login(res.data); // Update global context with populated data
                const reviews = await reviewService.getUserReviews();
                setUserReviews(reviews);
            } catch (err) {
                console.error("Failed to refresh profile", err);
            }
        };
        if (user) {
            fetchLatestProfile();
        }

        return () => clearTimeout(timer);
    }, []);

    // Effect: Fetch address text when user location is available
    useEffect(() => {
        if (user?.location?.lat && user?.location?.lng) {
            reverseGeocode(user.location.lat, user.location.lng).then(address => {
                setDisplayAddress(address);
            });
        } else {
            setDisplayAddress("Location not set");
        }
    }, [user?.location]);

    // Handle new location selection from modal
    const handleLocationSelect = async (lat, lng) => {
        try {
            // 1. Update Backend
            const updatedRes = await api.put('/auth/profile', {
                location: { lat, lng }
            });

            // 2. Update Auth Context
            login(updatedRes.data);

            // 3. Update UI Address Immediately
            const newAddress = await reverseGeocode(lat, lng);
            setDisplayAddress(newAddress);
            setIsLocationModalOpen(false); // Close modal

            setMessage({ type: 'success', text: 'Location updated!' });
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to update location.' });
        }
    };

    // 1. STATE: Loading
    if (isInitialLoad) {
        return (
            <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '15px' }}>
                <Loader2 size={40} className="animate-spin" color="#6366f1" />
                <p style={{ color: '#94a3b8', fontSize: '14px' }}>Verifying Identity...</p>
            </div>
        );
    }

    // 2. STATE: Not Authenticated OR Zombie Session (Token exists but user data failed to load)
    // A 'Zombie Session' happens if you re-seeded the database while the user was logged in.
    if (!user || (!user.name && !user.email)) {
        return (
            <div style={{ padding: '100px 20px', textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', padding: '20px', background: 'rgba(251, 113, 133, 0.1)', borderRadius: '50%', marginBottom: '20px' }}>
                    <AlertCircle size={48} color="#fb7185" />
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>Session Expired</h2>
                <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Your account record might have been reset. Please log out and sign in again.</p>
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                    <a href="/login" style={{ padding: '12px 30px', background: '#6366f1', color: 'white', textDecoration: 'none', borderRadius: '10px', fontWeight: '600' }}>
                        Login Again
                    </a>
                </div>
            </div>
        );
    }

    // Image Upload Handler
    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        setMessage({ type: '', text: '' });

        const formData = new FormData();
        formData.append('image', file);

        try {
            // Upload the file to backend
            const uploadRes = await api.post('/upload/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // Update user profile in DB with the new path
            const updatedProfileRes = await api.put('/auth/profile', {
                profileImage: uploadRes.data.filePath
            });

            // Sync with global auth context
            login(updatedProfileRes.data);
            toast.success('Image updated successfully!');
            setMessage({ type: 'success', text: 'Image updated successfully!' });
        } catch (err) {
            toast.error('Upload failed. Please try again.');
            setMessage({ type: 'error', text: 'Upload failed. Please try again.' });
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteImage = async () => {
        const confirmed = await confirm({
            title: 'Remove Photo',
            message: 'Are you sure you want to remove your profile photo?',
            confirmText: 'Remove Photo',
            type: 'danger'
        });
        if (!confirmed) return;

        setUploading(true);
        try {
            const updatedProfileRes = await api.put('/auth/profile', {
                profileImage: ""
            });
            login(updatedProfileRes.data);
            toast.success('Profile photo removed.');
            setMessage({ type: 'success', text: 'Profile photo removed.' });
        } catch (err) {
            toast.error('Failed to remove photo.');
            setMessage({ type: 'error', text: 'Failed to remove photo.' });
        } finally {
            setUploading(false);
        }
    };

    // 3. STATE: Logged In (Always Rendered Content)
    return (
        <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>

            {/* SECTION 1: Profile Header */}
            <div className="glass" style={{
                padding: '40px',
                marginBottom: '30px',
                display: 'flex',
                alignItems: 'center',
                gap: '40px',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative Background Blur */}
                <div style={{
                    position: 'absolute', top: '-50%', left: '-10%', width: '40%', height: '200%',
                    background: 'linear-gradient(45deg, transparent, rgba(99, 102, 241, 0.1), transparent)',
                    transform: 'rotate(25deg)', pointerEvents: 'none'
                }} />

                {/* Profile Picture Section */}
                <div style={{ position: 'relative', width: '160px', height: '160px', flexShrink: 0 }}>
                    <div style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '4px solid #6366f1',
                        background: '#0f172a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 25px rgba(99, 102, 241, 0.25)'
                    }}>
                        {(!user?.profileImage || user.profileImage === "/uploads/profiles/default.png") ? (
                            <User size={80} color="#6366f1" />
                        ) : (
                            <img
                                src={getImageUrl(user?.profileImage, 'PROFILE')}
                                alt={user?.name || 'User'}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        )}
                    </div>

                    {/* Delete Button */}
                    {user?.profileImage && user.profileImage !== "/uploads/profiles/default.png" && (
                        <button
                            onClick={handleDeleteImage}
                            disabled={uploading}
                            style={{
                                position: 'absolute',
                                bottom: '5px',
                                left: '5px',
                                background: '#fb7185',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: 'none',
                                cursor: 'pointer',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                                transition: 'transform 0.2s',
                                zIndex: 10
                            }}
                            className="hover:scale-110"
                            title="Remove Photo"
                        >
                            <Trash2 size={18} color="white" />
                        </button>
                    )}

                    {/* Native File Input Styled with Icon */}
                    <label style={{
                        position: 'absolute',
                        bottom: '5px',
                        right: '5px',
                        background: '#6366f1',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        transition: 'transform 0.2s',
                        zIndex: 10
                    }} className="hover:scale-110">
                        {uploading ? <Loader2 size={18} className="animate-spin text-white" /> : <Camera size={18} color="white" />}
                        <input type="file" onChange={handleFileChange} style={{ display: 'none' }} accept="image/*" />
                    </label>
                </div>

                {/* Header Info */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0 }}>{user?.name || 'Loading Name...'}</h1>
                        <span style={{
                            padding: '6px 16px',
                            background: 'rgba(99, 102, 241, 0.1)',
                            borderRadius: '20px',
                            color: '#818cf8',
                            fontSize: '13px',
                            fontWeight: '700',
                            letterSpacing: '0.5px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}>
                            <Shield size={14} />
                            {(user?.role || 'user').toUpperCase()}
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '1.1rem', marginBottom: '24px' }}>
                        <Mail size={18} />
                        <span>{user?.email || 'Loading Email...'}</span>
                    </div>

                    {message.text && (
                        <div style={{
                            display: 'inline-flex',
                            padding: '10px 16px',
                            borderRadius: '8px',
                            fontSize: '14px',
                            background: message.type === 'success' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(251, 113, 133, 0.1)',
                            color: message.type === 'success' ? '#4ade80' : '#fb7185',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            {message.type === 'success' ? <Shield size={16} /> : <AlertCircle size={16} />}
                            {message.text}
                        </div>
                    )}
                </div>
            </div>

            {/* SECTION 2: Layout Grid */}
            <div className="profile-grid">

                {/* LEFT COLUMN: Account Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <User size={20} color="#6366f1" /> Account Information
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ paddingBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <span style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Full Name</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user?.name}</span>
                            </div>
                            <div style={{ paddingBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <span style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Email Address</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user?.email}</span>
                            </div>
                            <div style={{ paddingBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <span style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>User Role</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: '500', textTransform: 'capitalize' }}>{user?.role}</span>
                            </div>
                            <div>
                                <span style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Member Since</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                            </div>
                        </div>

                        <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <button style={{
                                padding: '12px',
                                background: 'rgba(99, 102, 241, 0.1)',
                                color: '#818cf8',
                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                borderRadius: '8px',
                                fontWeight: '600',
                                cursor: 'not-allowed',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }} disabled>
                                Edit Profile Details
                            </button>
                            <button style={{
                                padding: '12px',
                                background: 'transparent',
                                color: '#94a3b8',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '8px',
                                fontWeight: '600',
                                cursor: 'not-allowed',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }} disabled>
                                Change Password
                            </button>
                        </div>
                    </div>

                    {/* Info Card */}
                    <div className="glass" style={{ padding: '25px', background: 'rgba(34, 211, 238, 0.05)', border: '1px solid rgba(34, 211, 238, 0.1)' }}>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div style={{ minWidth: '40px', height: '40px', borderRadius: '50%', background: 'rgba(34, 211, 238, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <MapPin size={20} color="#22d3ee" />
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 8px 0', color: '#22d3ee' }}>Why set a location?</h4>
                                <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: '1.5' }}>
                                    Setting your personal radar center allows us to show you the best deals within walking distance of your home or office.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Personal Radar */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div className="glass" style={{ padding: '30px', height: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ padding: '8px', background: 'rgba(34, 211, 238, 0.1)', borderRadius: '10px' }}>
                                    <MapPin size={20} color="#22d3ee" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Personal Radar</h3>
                                    <p style={{ color: '#94a3b8', fontSize: '13px' }}>Manage your location preferences.</p>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '20px' }}>
                            <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '20px' }}>
                                <span style={{ display: 'block', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' }}>Current Address</span>
                                <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '500', lineHeight: '1.5' }}>
                                    {displayAddress}
                                </p>
                            </div>

                            <button
                                onClick={() => setIsLocationModalOpen(true)}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    background: 'linear-gradient(90deg, #22d3ee, #0ea5e9)',
                                    color: '#0f172a',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    boxShadow: '0 4px 15px rgba(34, 211, 238, 0.2)'
                                }}
                            >
                                <MapPin size={18} /> Change Location
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <LocationPickerModal
                isOpen={isLocationModalOpen}
                onClose={() => setIsLocationModalOpen(false)}
                currentPos={user?.location}
                onLocationSelect={handleLocationSelect}
            />

            {/* SECTION 3: Wishlist Summary */}
            <div className="glass" style={{ marginTop: '30px', padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ padding: '8px', background: 'rgba(244, 63, 94, 0.1)', borderRadius: '10px' }}>
                            <Heart size={20} color="#f43f5e" />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>My Wishlist</h3>
                            <p style={{ color: '#94a3b8', fontSize: '13px' }}>Manage your {user?.wishlist?.length || 0} saved shops.</p>
                        </div>
                    </div>
                    <Link to="/wishlist" style={{ 
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', 
                        background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', 
                        borderRadius: '10px', textDecoration: 'none', fontWeight: '600', fontSize: '14px' 
                    }}>
                        Open Wishlist <ArrowRight size={16} />
                    </Link>
                </div>

                {user?.wishlist && user.wishlist.length > 0 ? (
                    <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '10px' }}>
                        {user.wishlist.slice(0, 3).map(shop => (
                            shop && (
                                <div key={shop._id} style={{ 
                                    minWidth: '200px', padding: '12px', background: 'rgba(255,255,255,0.03)', 
                                    borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' 
                                }}>
                                    <div style={{ fontWeight: '600', color: '#fff', fontSize: '14px', marginBottom: '4px' }}>{shop.name}</div>
                                    <div style={{ color: '#94a3b8', fontSize: '12px' }}>{shop.category}</div>
                                </div>
                            )
                        ))}
                        {user.wishlist.length > 3 && (
                            <div style={{ minWidth: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                                +{user.wishlist.length - 3}
                            </div>
                        )}
                    </div>
                ) : (
                    <p style={{ color: '#94a3b8', fontSize: '14px', fontStyle: 'italic' }}>No shops saved yet.</p>
                )}
            </div>

            {/* SECTION 4: Activity Log Summary */}
            <div className="glass" style={{ 
                marginTop: '30px', 
                padding: '30px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.3s ease'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ padding: '8px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '10px' }}>
                            <Activity size={20} color="#6366f1" />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Recent Activity</h3>
                            <p style={{ color: '#94a3b8', fontSize: '13px' }}>Your latest reviews and ratings.</p>
                        </div>
                    </div>
                    <Link to="/activity" style={{ 
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', 
                        background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', 
                        borderRadius: '10px', textDecoration: 'none', fontWeight: '600', fontSize: '14px' 
                    }}>
                        Full History <ArrowRight size={16} />
                    </Link>
                </div>

                {userReviews.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {userReviews.slice(0, 2).map(review => (
                            <div key={review._id} style={{
                                background: 'rgba(255, 255, 255, 0.03)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontSize: '14px' }}>
                                        <strong style={{ color: '#6366f1' }}>{review.shopId?.name || 'Unknown Shop'}</strong>
                                        <p style={{ margin: '4px 0 0 0', color: '#cbd5e1' }}>"{review.comment}"</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '2px' }}>
                                        {[...Array(review.rating)].map((_, i) => <Star key={i} size={12} color="#fbbf24" fill="#fbbf24" />)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                        <p style={{ fontStyle: 'italic', fontSize: '14px' }}>No reviews yet.</p>
                    </div>
                )}
            </div>

            {/* SECTION 5: Help & Support (Conditional) */}
            {activeTab === 'help' && (
                <div className="glass" style={{ marginTop: '30px', padding: '30px', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.2)' }} id="help">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                        <HelpCircle size={28} color="#6366f1" />
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '700' }}>Help & Support</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                        <div style={{ padding: '30px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                            <h4 style={{ color: '#fff', marginBottom: '20px', fontSize: '1.2rem' }}>Frequently Asked Questions</h4>
                            <ul style={{ color: '#94a3b8', fontSize: '15px', listStyle: 'none', padding: 0 }}>
                                <li style={{ marginBottom: '16px', display: 'flex', gap: '10px' }}>
                                    <span style={{ color: '#6366f1', fontWeight: 'bold' }}>Q:</span>
                                    <span><strong>How do I claim a deal?</strong> - Just show the deal to the shop owner at checkout.</span>
                                </li>
                                <li style={{ marginBottom: '16px', display: 'flex', gap: '10px' }}>
                                    <span style={{ color: '#6366f1', fontWeight: 'bold' }}>Q:</span>
                                    <span><strong>Is it free?</strong> - Yes, DealRadar is free for all customers!</span>
                                </li>
                                <li style={{ marginBottom: '16px', display: 'flex', gap: '10px' }}>
                                    <span style={{ color: '#6366f1', fontWeight: 'bold' }}>Q:</span>
                                    <span><strong>How do I report a fake deal?</strong> - Use the report button on the shop's page.</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                .animate-spin { animation: spin 1s linear infinite; }
                .hover\\:scale-110:hover { transform: scale(1.1); }
                .hover\\:scale-105:hover { transform: scale(1.02); }
                
                /* Layout Grid */
                .profile-grid {
                    display: grid;
                    grid-template-columns: 350px 1fr;
                    gap: 30px;
                    align-items: start;
                }
                
                @media (max-width: 900px) {
                    .profile-grid {
                        grid-template-columns: 1fr;
                    }
                    .glass {
                        padding: 20px !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Profile;
