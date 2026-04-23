import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import recommendationService from '../services/recommendationService';
import dealService from '../services/dealService';
import { 
    Sparkles, MapPin, Star, Tag, TrendingUp, Ticket, ArrowRight,
    Laptop, Shirt, ShoppingBasket, Utensils, Cog
} from 'lucide-react';
import { getImageUrl } from '../config';

const Home = () => {
    const { isAuthenticated } = useAuth();
    const [recommendations, setRecommendations] = useState([]);
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isAuthenticated) {
            const fetchData = async () => {
                setLoading(true);
                setError('');
                
                try {
                    // Fetch Recommendations
                    try {
                        const recData = await recommendationService.getRecommendations();
                        setRecommendations(recData.slice(0, 3));
                    } catch (err) {
                        console.log('Recommendation engine skipping: Needs user location.');
                        setRecommendations([]);
                    }

                    // Fetch Latest Deals
                    const dealData = await dealService.getActiveDeals();
                    setDeals(dealData.slice(0, 6)); 
                } catch (err) {
                    console.error('Fetch failed:', err);
                    setError('Unable to load latest offers. Please try again.');
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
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
                    <>
                        {/* CATEGORY BROWSE SECTION */}
                        <section style={{ marginBottom: '80px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                                <div style={{ background: 'rgba(34, 211, 238, 0.1)', padding: '10px', borderRadius: '12px' }}>
                                    <Tag size={24} color="#22d3ee" />
                                </div>
                                <h2 style={{ fontSize: '2rem', fontWeight: '700' }}>Browse by Category</h2>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px' }}>
                                {[
                                    { name: 'All', icon: Sparkles, color: '#6366f1' },
                                    { name: 'Electronics', icon: Laptop, color: '#6366f1' },
                                    { name: 'Fashion', icon: Shirt, color: '#ec4899' },
                                    { name: 'Grocery', icon: ShoppingBasket, color: '#10b981' },
                                    { name: 'Restaurant', icon: Utensils, color: '#f59e0b' },
                                    { name: 'Services', icon: Cog, color: '#64748b' }
                                ].map((cat) => (
                                    <Link 
                                        to={`/shops?category=${cat.name}`} 
                                        key={cat.name}
                                        style={{ textDecoration: 'none' }}
                                    >
                                        <div className="glass" style={{ 
                                            padding: '30px 20px', 
                                            textAlign: 'center', 
                                            transition: 'all 0.3s ease',
                                            cursor: 'pointer',
                                            border: '1px solid rgba(255,255,255,0.05)',
                                            background: 'rgba(255,255,255,0.02)'
                                        }} onMouseOver={e => {
                                            e.currentTarget.style.transform = 'translateY(-8px)';
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                            e.currentTarget.style.borderColor = cat.color;
                                        }} onMouseOut={e => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                        }}>
                                            <div style={{ 
                                                width: '60px', 
                                                height: '60px', 
                                                borderRadius: '50%', 
                                                background: `${cat.color}15`, 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center',
                                                margin: '0 auto 15px',
                                                color: cat.color
                                            }}>
                                                <cat.icon size={28} />
                                            </div>
                                            <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#e2e8f0' }}>{cat.name}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>

                        <section style={{ marginBottom: '60px' }}>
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
                                {recommendations.map((rec, index) => {
                                    const primaryCategory = Array.isArray(rec.categories) ? rec.categories[0] : rec.category;
                                    const mainImage = rec.deal?.dealImage ? getImageUrl(rec.deal.dealImage, 'DEAL', primaryCategory) : getImageUrl(rec.shopImage, 'SHOP', primaryCategory);
                                    const title = rec.deal ? rec.deal.title : rec.shopName;
                                    const discount = rec.deal ? rec.deal.discountPercentage : null;
                                    const shopId = rec.shopId || rec._id;

                                    return (
                                        <Link to={rec.deal ? `/deals/${rec.deal._id}` : `/shops/${shopId}`} key={index} style={{ textDecoration: 'none', color: 'inherit' }}>
                                            <div className="glass" style={{ padding: '0', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', transition: 'transform 0.2s', cursor: 'pointer' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                                <div style={{ width: '100%', height: '220px', position: 'relative', background: '#1e293b' }}>
                                                    <img src={mainImage} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    {discount && (
                                                        <div style={{ position: 'absolute', top: '15px', left: '15px', background: '#e11d48', color: 'white', padding: '8px 16px', borderRadius: '12px', fontWeight: '800', fontSize: '1.2rem', boxShadow: '0 4px 12px rgba(225, 29, 72, 0.4)' }}>
                                                            {discount}% OFF
                                                        </div>
                                                    )}
                                                    <div style={{ position: 'absolute', bottom: '15px', right: '15px', background: 'rgba(15, 23, 42, 0.8)', padding: '5px 12px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '5px', backdropFilter: 'blur(5px)' }}>
                                                        <Star size={14} color="#fcd34d" fill="#fcd34d" />
                                                        <span style={{ fontWeight: '600', color: 'white' }}>{rec.rating}</span>
                                                    </div>
                                                </div>

                                                <div style={{ padding: '24px', flex: 1 }}>
                                                    {rec.reason && (
                                                        <div style={{ display: 'inline-block', background: '#6366f11a', color: '#6366f1', fontSize: '11px', fontWeight: '700', padding: '4px 8px', borderRadius: '4px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                            <Sparkles size={10} style={{ display: 'inline', marginRight: '4px' }} />
                                                            {rec.reason}
                                                        </div>
                                                    )}
                                                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#fff', marginBottom: '12px', lineHeight: '1.3' }}>{title}</h3>
                                                    <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', background: '#334155' }}>
                                                                <img src={getImageUrl(rec.shopImage, 'SHOP', primaryCategory)} alt={rec.shopName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            </div>
                                                            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#e2e8f0', margin: 0 }}>{rec.shopName}</h4>
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '15px', color: '#94a3b8', fontSize: '13px' }}>
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Tag size={13} /> {primaryCategory}</span>
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={13} /> {rec.distance} km away</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>

                        <section style={{ marginBottom: '40px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ background: '#ec4899', padding: '10px', borderRadius: '12px' }}>
                                        <Ticket size={24} color="white" />
                                    </div>
                                    <h2 style={{ fontSize: '2rem', fontWeight: '700' }}>Latest Offers</h2>
                                </div>
                                <Link to="/shops" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ec4899', textDecoration: 'none', fontWeight: '600' }}>
                                    View All Deals <ArrowRight size={18} />
                                </Link>
                            </div>

                            {!loading && deals.length > 0 && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                                    {deals.map(deal => {
                                        const shop = deal.shopId;
                                        if (!shop) return null;
                                        const primaryCategory = Array.isArray(shop.categories) ? shop.categories[0] : shop.category;
                                        const mainImage = deal.dealImage ? getImageUrl(deal.dealImage, 'DEAL', primaryCategory) : getImageUrl(shop.shopImage || '', 'SHOP', primaryCategory);

                                        return (
                                            <Link to={`/deals/${deal._id}`} key={deal._id} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                <div className="glass" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', transition: 'transform 0.2s', border: '1px solid rgba(236, 72, 153, 0.2)' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                                    <div style={{ width: '100%', height: '180px', position: 'relative' }}>
                                                        <img src={mainImage} alt={deal.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        <div style={{ position: 'absolute', top: '15px', right: '15px', background: '#e11d48', color: 'white', padding: '6px 12px', borderRadius: '8px', fontWeight: '800', fontSize: '1rem', boxShadow: '0 4px 12px rgba(225, 29, 72, 0.4)' }}>
                                                            {deal.discountPercentage}% OFF
                                                        </div>
                                                    </div>
                                                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff', marginBottom: '10px' }}>{deal.title}</h3>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                            <div style={{ width: '24px', height: '24px', borderRadius: '6px', overflow: 'hidden' }}>
                                                                <img src={getImageUrl(shop.shopImage, 'SHOP', primaryCategory)} alt={shop.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            </div>
                                                            <span style={{ fontSize: '0.9rem', color: '#cbd5e1', fontWeight: '500' }}>{shop.name}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}

                            {!loading && deals.length === 0 && !error && (
                                <div className="glass" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                                    <p>No offers available at the moment. Check back soon!</p>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default Home;
