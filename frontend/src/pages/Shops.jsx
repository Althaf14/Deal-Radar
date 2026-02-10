import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import shopService from '../services/shopService';
import { Store, Star, ArrowRight, Tag, MapPin, Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '../config';

/**
 * ACADEMIC NOTE: Visual Trust and E-commerce
 * Storefront imagery acts as a 'digital window'. For local commerce, seeing 
 * the physical facade or interior of a shop helps users bridge the gap 
 * between the digital and physical worlds, significantly increasing the 
 * probability of a physical visit.
 */

const Shops = () => {
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filter State
    const [filters, setFilters] = useState({
        search: '',
        category: 'All',
        minRating: 0,
    });

    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(filters.search);
        }, 500);
        return () => clearTimeout(timer);
    }, [filters.search]);

    useEffect(() => {
        const fetchShops = async () => {
            setLoading(true);
            try {
                // Pass debounced search + other filters
                const queryFilters = { ...filters, search: debouncedSearch };
                const data = await shopService.getShops(queryFilters);
                setShops(data);
            } catch (err) {
                setError('Unable to load shops. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchShops();
    }, [debouncedSearch, filters.category, filters.minRating]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div style={{ padding: '60px 40px' }}>
            <header style={{ marginBottom: '48px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>Nearby Shops</h1>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>Discover unique stores and amazing retailers in your area.</p>
            </header>

            {/* Filter Bar */}
            <div className="glass" style={{ padding: '20px', marginBottom: '40px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                {/* Search Input */}
                <div style={{ flex: 2, minWidth: '250px' }}>
                    <input
                        type="text"
                        placeholder="Search shops by name..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'rgba(255, 255, 255, 0.5)', outline: 'none' }}
                    />
                </div>

                {/* Category Dropdown */}
                <div style={{ flex: 1, minWidth: '150px' }}>
                    <select
                        value={filters.category}
                        onChange={(e) => handleFilterChange('category', e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'rgba(255, 255, 255, 0.5)', outline: 'none' }}
                    >
                        <option value="All">All Categories</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Fashion">Fashion</option>
                        <option value="Grocery">Grocery</option>
                        <option value="Restaurant">Restaurant</option>
                    </select>
                </div>

                {/* Rating Filter */}
                <div style={{ flex: 1, minWidth: '150px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>Min Rating: {filters.minRating}+</span>
                    <input
                        type="range"
                        min="0"
                        max="5"
                        step="0.5"
                        value={filters.minRating}
                        onChange={(e) => handleFilterChange('minRating', e.target.value)}
                        style={{ flex: 1, cursor: 'pointer' }}
                    />
                </div>
            </div>

            {loading && (
                <div style={{ textAlign: 'center', padding: '100px' }}>
                    <div style={{ width: '50px', height: '50px', border: '5px solid rgba(99, 102, 241, 01)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
                </div>
            )}

            {error && (
                <div className="glass" style={{ padding: '24px', textAlign: 'center', color: '#fb7185', border: '1px solid rgba(251, 113, 133, 0.3)' }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
                {shops.map(shop => (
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
                            transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        {/* Shop Header Image */}
                        <div style={{ width: '100%', height: '160px', background: '#1e293b', position: 'relative' }}>
                            <img
                                src={getImageUrl(shop.shopImage, 'SHOP')}
                                alt={shop.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(251, 191, 36, 0.9)', padding: '4px 8px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px', backdropFilter: 'blur(4px)' }}>
                                <Star size={12} color="white" fill="white" />
                                <span style={{ color: 'white', fontWeight: '800', fontSize: '12px' }}>{shop.rating}</span>
                            </div>
                        </div>

                        <div style={{ padding: '24px', flex: 1 }}>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '8px' }}>{shop.name}</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Tag size={16} /> {shop.category}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={16} /> Nearby Shop</span>
                            </div>

                            <div style={{
                                color: '#6366f1',
                                fontWeight: '600',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '15px'
                            }}>
                                Enter Shop <ArrowRight size={16} />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {!loading && shops.length === 0 && (
                <div className="glass" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                    <p>No shops are currently registered in your area.</p>
                </div>
            )}

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
};

export default Shops;
