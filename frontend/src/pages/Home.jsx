import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import recommendationService from '../services/recommendationService';
import { Sparkles, MapPin, Star, Tag, TrendingUp, Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '../config';

/**
 * ACADEMIC NOTE: Visual UX Importance
 * Integrating imagery into recommendation systems reduces cognitive load. 
 * Humans process visual data 60,000 times faster than text, so the 'shopImage' 
 * provides immediate brand recognition and context, leading to higher 
 * user engagement and trust in the AI's suggestions.
 */

const Home = () => {
    const { isAuthenticated } = useAuth();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isAuthenticated) {
            const fetchRecommendations = async () => {
                setLoading(true);
                try {
                    const data = await recommendationService.getRecommendations();
                    setRecommendations(data);
                } catch (err) {
                    setError(err.response?.data?.message || 'Complete your profile to see nearby deals.');
                } finally {
                    setLoading(false);
                }
            };
            fetchRecommendations();
        }
    }, [isAuthenticated]);

    const heroStyle = {
        padding: '80px 20px',
        textAlign: 'center',
        background: 'radial-gradient(circle at top, rgba(99, 102, 241, 0.1), transparent)',
    };

    return (
        <div style={{ minHeight: '100vh' }}>
            <header style={heroStyle}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '1rem', background: 'linear-gradient(to right, #6366f1, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Hyperlocal. Personal. Powerful.
                </h1>
                <p style={{ color: '#94a3b8', fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 2rem' }}>
                    Your AI-powered shopping companion that brings the best deals from your neighborhood directly to you.
                </p>
            </header>

            <main style={{ padding: '0 40px 80px' }}>
                {!isAuthenticated ? (
                    <div className="glass" style={{ padding: '40px', textAlign: 'center', maxWidth: '600px', margin: '40px auto' }}>
                        <Sparkles size={48} color="#6366f1" style={{ marginBottom: '20px' }} />
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Unlock Personalized Deals</h3>
                        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>Join DealRadar today to see amazing discounts from shops near you based on your unique interests.</p>
                        <button onClick={() => window.location.href = '/register'} style={{ background: '#6366f1', color: 'white', border: 'none', padding: '12px 32px', borderRadius: '12px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' }}>
                            Create Free Account
                        </button>
                    </div>
                ) : (
                    <section>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                            <div style={{ background: '#6366f1', padding: '10px', borderRadius: '12px' }}>
                                <TrendingUp size={24} color="white" />
                            </div>
                            <h2 style={{ fontSize: '2rem', fontWeight: '700' }}>Smart Recommendations</h2>
                        </div>

                        {loading && (
                            <div style={{ textAlign: 'center', padding: '60px' }}>
                                <div style={{ width: '40px', height: '40px', border: '4px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }}></div>
                                <p style={{ color: '#94a3b8' }}>Finding the best deals near you...</p>
                            </div>
                        )}

                        {error && <p style={{ color: '#fb7185', background: 'rgba(251, 113, 133, 0.1)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(251, 113, 133, 0.2)' }}>{error}</p>}

                        {!loading && !error && recommendations.length === 0 && (
                            <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
                                <MapPin size={48} color="#94a3b8" style={{ marginBottom: '20px' }} />
                                <p style={{ color: '#94a3b8' }}>No recommendations yet. Browse some shops to help our AI understand your style!</p>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' }}>
                            {recommendations.map((rec, index) => (
                                <div key={index} className="glass" style={{ padding: '0', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
                                    {/* Shop Image Section */}
                                    <div style={{ width: '100%', height: '180px', position: 'relative', background: '#1e293b' }}>
                                        <img
                                            src={getImageUrl(rec.shopImage, 'SHOP')}
                                            alt={rec.shopName}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                        <div style={{ position: 'absolute', bottom: '15px', right: '15px', background: 'rgba(15, 23, 42, 0.8)', padding: '5px 12px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '5px', backdropFilter: 'blur(5px)' }}>
                                            <Star size={14} color="#fcd34d" fill="#fcd34d" />
                                            <span style={{ fontWeight: '600', color: 'white' }}>{rec.rating}</span>
                                        </div>
                                    </div>

                                    <div style={{ padding: '24px', flex: 1 }}>
                                        {/* Recommendation Reason Tag */}
                                        {rec.reason && (
                                            <div style={{ display: 'inline-block', background: '#6366f11a', color: '#6366f1', fontSize: '11px', fontWeight: '700', padding: '4px 8px', borderRadius: '4px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                <Sparkles size={10} style={{ display: 'inline', marginRight: '4px' }} />
                                                {rec.reason}
                                            </div>
                                        )}
                                        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#fff', marginBottom: '8px' }}>{rec.shopName}</h3>
                                        <div style={{ display: 'flex', gap: '15px', color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Tag size={14} /> {rec.category}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {rec.distance} km</span>
                                        </div>

                                        {rec.deal && (
                                            <div style={{ padding: '20px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '16px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6366f1', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', marginBottom: '12px' }}>
                                                    HOT DEAL
                                                </div>
                                                <div style={{ display: 'flex', gap: '12px' }}>
                                                    {rec.deal.dealImage && (
                                                        <img
                                                            src={getImageUrl(rec.deal.dealImage, 'DEAL')}
                                                            alt={rec.deal.title}
                                                            style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }}
                                                        />
                                                    )}
                                                    <div>
                                                        <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '2px' }}>{rec.deal.title}</h4>
                                                        <p style={{ color: '#22d3ee', fontSize: '1.5rem', fontWeight: '800' }}>{rec.deal.discountPercentage}% OFF</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default Home;
