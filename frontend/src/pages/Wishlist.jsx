import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../config';
import { Heart, Star, Tag, ArrowRight, ShoppingBag, MapPin } from 'lucide-react';

const Wishlist = () => {
    const { user } = useAuth();
    const wishlist = user?.wishlist || [];

    return (
        <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
            <header style={{ marginBottom: '48px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div style={{ padding: '10px', background: 'rgba(244, 63, 94, 0.1)', borderRadius: '12px' }}>
                            <Heart size={24} color="#f43f5e" fill="#f43f5e" />
                        </div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>My Wishlist</h1>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>
                        Access your favorite shops and their latest deals instantly.
                    </p>
                </div>
                <div style={{ padding: '12px 20px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', fontSize: '14px', fontWeight: '600' }}>
                    {wishlist.length} Saved {wishlist.length === 1 ? 'Shop' : 'Shops'}
                </div>
            </header>

            {wishlist.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
                    {wishlist.map(shop => (
                        shop && shop._id ? (
                            <Link
                                to={`/shops/${shop._id}`}
                                key={shop._id}
                                className="glass"
                                style={{
                                    padding: '0',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    transition: 'transform 0.2s',
                                    background: 'rgba(15, 23, 42, 0.4)',
                                    border: '1px solid rgba(255, 255, 255, 0.05)'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <div style={{ width: '100%', height: '180px', background: '#1e293b', position: 'relative' }}>
                                    <img
                                        src={getImageUrl(shop.shopImage, 'SHOP', shop.category)}
                                        alt={shop.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(251, 191, 36, 1)', padding: '6px 12px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '5px', backdropFilter: 'blur(5px)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                                        <Star size={14} color="white" fill="white" />
                                        <span style={{ fontWeight: '800', color: 'white', fontSize: '14px' }}>{shop.rating}</span>
                                    </div>
                                </div>

                                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '8px', color: '#fff' }}>{shop.name}</h3>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
                                        <Tag size={16} color="#6366f1" />
                                        <span>{shop.category}</span>
                                        {shop.location?.address && (
                                            <>
                                                <span style={{ color: 'rgba(255,255,255,0.1)' }}>|</span>
                                                <MapPin size={16} />
                                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>{shop.location.address}</span>
                                            </>
                                        )}
                                    </div>

                                    <div style={{
                                        marginTop: 'auto',
                                        color: '#22d3ee',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '15px'
                                    }}>
                                        View Offers <ArrowRight size={16} />
                                    </div>
                                </div>
                            </Link>
                        ) : null
                    ))}
                </div>
            ) : (
                <div className="glass" style={{ padding: '80px 40px', textAlign: 'center', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '24px' }}>
                    <div style={{ 
                        width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.05)', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' 
                    }}>
                        <Heart size={40} color="#f43f5e" strokeWidth={1.5} />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '16px' }}>Your Wishlist is Empty</h2>
                    <p style={{ color: '#94a3b8', maxWidth: '500px', margin: '0 auto 32px', fontSize: '1.1rem', lineHeight: '1.6' }}>
                        Browse our curated selection of local shops and save the ones you love to keep track of their best offers.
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
                        <ShoppingBag size={20} /> Start Discovering
                    </Link>
                </div>
            )}
        </div>
    );
};

export default Wishlist;
