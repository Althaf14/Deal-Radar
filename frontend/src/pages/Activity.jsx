import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import reviewService from '../services/reviewService';
import { Activity, Star, Calendar, ArrowRight, Store, MessageSquare, Loader2 } from 'lucide-react';

const ActivityPage = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const userReviews = await reviewService.getUserReviews();
                setReviews(userReviews);
            } catch (err) {
                console.error("Failed to fetch activity", err);
            } finally {
                setLoading(false);
            }
        };
        fetchActivity();
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '20px' }}>
                <Loader2 size={40} color="#6366f1" className="animate-spin" />
                <p style={{ color: '#94a3b8', fontSize: '1.2rem', fontWeight: '500' }}>Loading your activity history...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px' }}>
            <header style={{ marginBottom: '48px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                    <div style={{ padding: '12px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '15px' }}>
                        <Activity size={32} color="#6366f1" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>My Activity</h1>
                        <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>
                            A complete history of your shop reviews and interactions.
                        </p>
                    </div>
                </div>
            </header>

            {reviews.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {reviews.map((review, index) => (
                        <div 
                            key={review._id} 
                            className="glass" 
                            style={{ 
                                padding: '30px', 
                                borderRadius: '20px', 
                                background: 'rgba(15, 23, 42, 0.4)',
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                transition: 'transform 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(10px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '50px', height: '50px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Store size={24} color="#6366f1" />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff' }}>
                                            {review.shopId?.name || 'Unknown Shop'}
                                        </h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
                                            <Calendar size={14} />
                                            {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', background: 'rgba(251, 191, 36, 0.1)', padding: '6px 12px', borderRadius: '10px', gap: '4px' }}>
                                    {[...Array(5)].map((_, i) => (
                                        <Star 
                                            key={i} 
                                            size={16} 
                                            color={i < review.rating ? "#fbbf24" : "rgba(255,255,255,0.1)"} 
                                            fill={i < review.rating ? "#fbbf24" : "transparent"} 
                                        />
                                    ))}
                                </div>
                            </div>

                            <div style={{ 
                                padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', 
                                borderLeft: '4px solid #6366f1', display: 'flex', gap: '15px' 
                            }}>
                                <MessageSquare size={20} color="#6366f1" style={{ marginTop: '3px' }} />
                                <p style={{ color: '#cbd5e1', fontSize: '1.1rem', fontStyle: 'italic', lineHeight: '1.6' }}>
                                    "{review.comment}"
                                </p>
                            </div>

                            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                                <Link 
                                    to={`/shops/${review.shopId?._id}`}
                                    style={{ 
                                        display: 'flex', alignItems: 'center', gap: '8px', color: '#6366f1', 
                                        textDecoration: 'none', fontWeight: '700', fontSize: '14px',
                                        padding: '8px 16px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '10px'
                                    }}
                                >
                                    Visit Shop <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass" style={{ padding: '80px 40px', textAlign: 'center', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '24px' }}>
                    <div style={{ 
                        width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.05)', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' 
                    }}>
                        <MessageSquare size={40} color="#6366f1" strokeWidth={1.5} />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '16px' }}>No Activity Yet</h2>
                    <p style={{ color: '#94a3b8', maxWidth: '500px', margin: '0 auto 32px', fontSize: '1.1rem', lineHeight: '1.6' }}>
                        You haven't reviewed any shops yet. Your activity history will show up here once you start sharing your experiences!
                    </p>
                    <Link
                        to="/shops"
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: '10px',
                            padding: '16px 32px', background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                            color: 'white', textDecoration: 'none', borderRadius: '12px', fontWeight: '700', 
                            fontSize: '1.1rem', boxShadow: '0 10px 20px rgba(99, 102, 241, 0.2)'
                        }}
                    >
                        Explore Shops
                    </Link>
                </div>
            )}
            
            <style>{`
                .animate-spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default ActivityPage;
