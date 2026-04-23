import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import dealService from '../services/dealService';
import { Tag, MapPin, Star, ArrowRight, Percent, Navigation, Search, X, List, Map as MapIcon } from 'lucide-react';
import { getImageUrl } from '../config';
import { calculateDistance } from '../utils/geolocation';
import trackingService from '../services/trackingService';
import { useAuth } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const Shops = () => {
    const { isAuthenticated, user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const viewMode = (searchParams.get('view') === 'map' || searchParams.get('view') === 'grid') ? searchParams.get('view') : 'grid';
    const sortMode = searchParams.get('sort') || 'latest';
    const [deals, setDeals] = useState([]);

    const setViewMode = (mode) => {
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.set('view', mode);
            return next;
        });
    };
    const [filteredDeals, setFilteredDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [filters, setFilters] = useState({
        search: '',
        category: 'All',
        radius: 'All', // 'All', '5', '10', 'Custom'
        customRadius: '',
        minRating: 0,
        type: 'All'
    });

    useEffect(() => {
        const fetchDeals = async () => {
            setLoading(true);
            try {
                const data = await dealService.getActiveDeals();
                setDeals(data);
                setFilteredDeals(data);
            } catch (err) {
                setError('Unable to load offers. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchDeals();
    }, []);
 
    // Handle URL parameters for category search
    useEffect(() => {
        const catParam = searchParams.get('category');
        if (catParam) {
            handleFilterChange('category', catParam);
        }
    }, [searchParams]);

    useEffect(() => {
        let result = deals;

        // Search Filter
        if (filters.search) {
            result = result.filter(d =>
                (d.title && d.title.toLowerCase().includes(filters.search.toLowerCase())) ||
                (d.shopId && d.shopId.name.toLowerCase().includes(filters.search.toLowerCase())) ||
                (d.productName && d.productName.toLowerCase().includes(filters.search.toLowerCase()))
            );
        }

        // Category Filter
        if (filters.category !== 'All') {
            result = result.filter(d => 
                d.shopId && (
                    (Array.isArray(d.shopId.categories) && (d.shopId.categories.includes(filters.category) || d.shopId.categories.includes('All'))) ||
                    (d.shopId.category === filters.category || d.shopId.category === 'All')
                )
            );
        }

        // Rating Filter
        if (filters.minRating > 0) {
            result = result.filter(d => d.shopId && d.shopId.rating >= filters.minRating);
        }

        // Deal Type Filter
        if (filters.type !== 'All') {
            result = result.filter(d => 
                d.type === filters.type || 
                (filters.type === 'product' && d.productName) // Handle legacy data with productName
            );
        }
        
        // Radius Filtering
        if (filters.radius !== 'All' && user?.location?.lat) {
            const maxDistance = filters.radius === 'Custom' ? parseFloat(filters.customRadius) : parseFloat(filters.radius);
            if (maxDistance > 0) {
                result = result.filter(d => {
                    if (!d.shopId?.location) return false;
                    const distance = calculateDistance(
                        user.location.lat,
                        user.location.lng,
                        d.shopId.location.lat,
                        d.shopId.location.lng
                    );
                    return distance <= maxDistance;
                });
            }
        }

        // Sort Filtering
        if (sortMode === 'trending') {
            // Trending Logic: (Views * 0.7) + (DiscountPercentage * 0.3)
            result = [...result].sort((a, b) => {
                const scoreA = ((a.views || 0) * 0.7) + ((a.discountPercentage || 0) * 0.3);
                const scoreB = ((b.views || 0) * 0.7) + ((b.discountPercentage || 0) * 0.3);
                return scoreB - scoreA;
            });
        }

        setFilteredDeals(result);
    }, [filters.search, filters.category, filters.minRating, filters.radius, filters.customRadius, filters.type, deals, user?.location, sortMode]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));

        if (key === 'category' && value !== 'All' && isAuthenticated) {
            trackingService.trackSearch(value).catch(err => console.error("Search track failed", err));
        }
    };

    return (
        <div style={{ padding: '60px 40px' }}>
            <header style={{ marginBottom: '48px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>{sortMode === 'trending' ? '🔥 Trending Deals' : 'Best Offers Nearby'}</h1>
                    <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>{sortMode === 'trending' ? 'The most popular offers in your community right now.' : 'Discover amazing deals and discounts in your local area.'}</p>
                </div>
                
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <button 
                        onClick={() => setViewMode('grid')} 
                        style={{ 
                            padding: '10px 20px', 
                            borderRadius: '8px', 
                            border: 'none', 
                            background: viewMode === 'grid' ? '#6366f1' : 'transparent',
                            color: viewMode === 'grid' ? 'white' : '#94a3b8',
                            display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        <List size={18} /> Catalog
                    </button>
                    <button 
                        onClick={() => setViewMode('map')} 
                        style={{ 
                            padding: '10px 20px', 
                            borderRadius: '8px', 
                            border: 'none', 
                            background: viewMode === 'map' ? '#6366f1' : 'transparent',
                            color: viewMode === 'map' ? 'white' : '#94a3b8',
                            display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        <MapIcon size={18} /> Map
                    </button>
                </div>
            </header>

            <div className="glass" style={{ 
                padding: '30px', 
                marginBottom: '40px', 
                display: 'flex', 
                gap: '24px', 
                flexWrap: 'wrap', 
                alignItems: 'flex-end',
                background: 'rgba(15, 23, 42, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
                {/* Search Field */}
                <div style={{ flex: 2, minWidth: '280px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Search</label>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="Deals, shops, or brands..."
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            className="premium-input"
                            style={{ paddingLeft: '45px', paddingRight: '45px' }}
                        />
                        <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                        {filters.search && (
                            <button 
                                onClick={() => handleFilterChange('search', '')}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex' }}
                            >
                                <X size={18} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Category Filter Chips */}
                <div style={{ width: '100%', marginTop: '10px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Shop Niches</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {["All", "Electronics", "Fashion", "Grocery", "Restaurant", "Food", "Services", "Home Decor"].map(cat => (
                            <button
                                key={cat}
                                onClick={() => handleFilterChange('category', cat)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    background: filters.category === cat ? 'rgba(99, 102, 241, 0.2)' : 'rgba(15, 23, 42, 0.3)',
                                    border: `1px solid ${filters.category === cat ? '#6366f1' : 'rgba(255, 255, 255, 0.05)'}`,
                                    color: filters.category === cat ? 'white' : '#94a3b8'
                                }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Radius Filter */}
                <div style={{ flex: 1, minWidth: '180px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Distance</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <select
                                value={filters.radius}
                                onChange={(e) => handleFilterChange('radius', e.target.value)}
                                className="premium-input"
                                style={{ paddingLeft: '40px', appearance: 'none' }}
                            >
                                <option value="All">Anywhere</option>
                                <option value="5">Within 5km</option>
                                <option value="10">Within 10km</option>
                                <option value="Custom">Custom...</option>
                            </select>
                            <Navigation size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#6366f1' }} />
                            <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '5px solid #64748b' }}></div>
                        </div>
                        {filters.radius === 'Custom' && (
                            <input
                                type="number"
                                placeholder="KM"
                                value={filters.customRadius}
                                onChange={(e) => handleFilterChange('customRadius', e.target.value)}
                                className="premium-input"
                                style={{ width: '80px', textAlign: 'center' }}
                            />
                        )}
                    </div>
                </div>

                {/* Rating Filter */}
                <div style={{ flex: 1, minWidth: '220px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Min Rating</label>
                        <span style={{ fontSize: '12px', fontWeight: '800', color: '#6366f1' }}>{filters.minRating} Stars</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '45px' }}>
                        <Star size={16} color={filters.minRating > 0 ? '#6366f1' : '#475569'} fill={filters.minRating > 0 ? '#6366f1' : 'transparent'} />
                        <input
                            type="range"
                            min="0"
                            max="5"
                            step="0.5"
                            value={filters.minRating}
                            onChange={(e) => handleFilterChange('minRating', e.target.value)}
                            className="premium-slider"
                        />
                    </div>
                </div>
            </div>

            {/* Type Filter Chips */}
            <div style={{ marginBottom: '25px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Offer Focus:</span>
                {['All', 'shop', 'product'].map(t => (
                    <button
                        key={t}
                        onClick={() => handleFilterChange('type', t)}
                        style={{
                            padding: '8px 20px',
                            borderRadius: '20px',
                            border: '1px solid',
                            background: filters.type === t ? (t === 'shop' ? 'rgba(99, 102, 241, 0.2)' : t === 'product' ? 'rgba(34, 211, 238, 0.2)' : 'rgba(255,255,255,0.1)') : 'rgba(15, 23, 42, 0.3)',
                            borderColor: filters.type === t ? (t === 'shop' ? '#6366f1' : t === 'product' ? '#22d3ee' : '#fff') : 'rgba(255,255,255,0.05)',
                            color: filters.type === t ? 'white' : '#94a3b8',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        {t === 'All' ? 'All' : t === 'shop' ? 'Store-wide' : 'Individual Products'}
                    </button>
                ))}
            </div>

            {loading && (
                <div style={{ textAlign: 'center', padding: '100px' }}>
                    <div style={{ width: '50px', height: '50px', border: '5px solid rgba(99, 102, 241, 1)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
                </div>
            )}

            {error && (
                <div className="glass" style={{ padding: '24px', textAlign: 'center', color: '#fb7185', border: '1px solid rgba(251, 113, 133, 0.3)' }}>
                    {error}
                </div>
            )}

            {/* Grid View */}
            {!loading && !error && viewMode === 'grid' && filteredDeals.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
                    {filteredDeals.map(deal => {
                        const shop = deal.shopId;
                        if (!shop) return null; // Defensive check
                        
                        const primaryCategory = Array.isArray(shop.categories) ? shop.categories[0] : shop.category;
                        const mainImage = deal.dealImage ? getImageUrl(deal.dealImage, 'DEAL', primaryCategory) : getImageUrl(shop.shopImage || '', 'SHOP', primaryCategory);

                        return (
                            <Link
                                to={`/deals/${deal._id}`}
                                key={deal._id}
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
                                {/* Deal Header Image */}
                                <div style={{ width: '100%', height: '200px', background: '#1e293b', position: 'relative' }}>
                                    <img
                                        src={mainImage}
                                        alt={deal.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    {deal.discountPercentage && (
                                        <div style={{ position: 'absolute', top: '15px', left: '15px', background: '#e11d48', color: 'white', padding: '6px 14px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px', backdropFilter: 'blur(4px)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                                            <Percent size={14} color="white" />
                                            <span style={{ color: 'white', fontWeight: '800', fontSize: '14px' }}>{deal.discountPercentage}% OFF</span>
                                        </div>
                                    )}
                                    <div style={{ position: 'absolute', bottom: '15px', right: '15px', background: 'rgba(15, 23, 42, 0.8)', padding: '5px 12px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '5px', backdropFilter: 'blur(5px)' }}>
                                        <Star size={14} color="#fcd34d" fill="#fcd34d" />
                                        <span style={{ fontWeight: '600', color: 'white' }}>{shop.rating}</span>
                                    </div>
                                </div>

                                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                        <span style={{ 
                                            padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase',
                                            background: deal.type === 'product' ? 'rgba(34, 211, 238, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                                            color: deal.type === 'product' ? '#22d3ee' : '#818cf8',
                                            border: `1px solid ${deal.type === 'product' ? 'rgba(34, 211, 238, 0.2)' : 'rgba(99, 102, 241, 0.2)'}`
                                        }}>
                                            {deal.type === 'product' ? 'Product Deal' : 'Shop-wide Offer'}
                                        </span>
                                        {deal.productName && (
                                            <span style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '500' }}>• {deal.productName}</span>
                                        )}
                                    </div>
                                    <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '8px', flex: 1, color: '#fff' }}>{deal.title}</h3>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontSize: '15px', marginBottom: '16px', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '8px' }}>
                                        <MapPin size={16} color="#6366f1" />
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '200px' }}>
                                                    {Array.isArray(shop.categories) ? (
                                                        shop.categories.slice(0, 2).map((c, i) => (
                                                            <span key={i} style={{ 
                                                                fontSize: '10px', 
                                                                background: 'rgba(99, 102, 241, 0.15)', 
                                                                color: '#818cf8', 
                                                                padding: '2px 8px', 
                                                                borderRadius: '4px',
                                                                fontWeight: '700'
                                                            }}>{c}</span>
                                                        ))
                                                    ) : (
                                                        <span>{shop.category}</span>
                                                    )}
                                                    {shop.categories?.length > 2 && <span style={{ fontSize: '10px', color: '#64748b' }}>+{shop.categories.length - 2}</span>}
                                                </div>
                                                {user?.location?.lat && shop.location?.lat && (
                                                    <span style={{ fontSize: '12px', color: '#6366f1', fontWeight: '700' }}>
                                                        {calculateDistance(user.location.lat, user.location.lng, shop.location.lat, shop.location.lng).toFixed(1)} km
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                                                <strong>{shop.name}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{
                                        color: '#22d3ee',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '15px'
                                    }}>
                                        Claim Deal <ArrowRight size={16} />
                                    </div>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            )}
            
            {/* Map View */}
            {!loading && !error && viewMode === 'map' && (
                <div style={{ height: '650px', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.1)', position: 'relative', zIndex: 1, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                    <MapContainer
                        center={user?.location?.lat ? [user.location.lat, user.location.lng] : [9.9312, 76.2673]}
                        zoom={13}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {filteredDeals.map(deal => {
                            const shop = deal.shopId;
                            if (!shop?.location?.lat || !shop?.location?.lng) return null;
                            
                            const primaryCategory = Array.isArray(shop.categories) ? shop.categories[0] : shop.category;
                            const popupImage = deal.dealImage ? getImageUrl(deal.dealImage, 'DEAL', primaryCategory) : getImageUrl(shop.shopImage || '', 'SHOP', primaryCategory);

                            return (
                                <Marker 
                                    key={deal._id} 
                                    position={[shop.location.lat, shop.location.lng]}
                                >
                                    <Popup minWidth={250} className="custom-popup">
                                        <div style={{ color: '#1e293b', overflow: 'hidden', borderRadius: '8px' }}>
                                            <div style={{ width: '100%', height: '120px', marginBottom: '12px' }}>
                                                <img src={popupImage} alt={deal.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                                            </div>
                                            <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>{deal.title}</h4>
                                            <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: '#6366f1', fontWeight: '800' }}>{deal.discountPercentage}% OFF</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#64748b', marginBottom: '12px' }}>
                                                <MapPin size={12} /> {shop.name}
                                            </div>
                                            <Link 
                                                to={`/deals/${deal._id}`} 
                                                style={{ 
                                                    display: 'block', 
                                                    textAlign: 'center',
                                                    padding: '8px', 
                                                    background: '#6366f1', 
                                                    color: 'white', 
                                                    textDecoration: 'none', 
                                                    borderRadius: '6px', 
                                                    fontWeight: '700',
                                                    fontSize: '0.85rem'
                                                }}
                                            >
                                                View Deal Details
                                            </Link>
                                        </div>
                                    </Popup>
                                </Marker>
                            );
                        })}
                    </MapContainer>
                </div>
            )}

            {!loading && filteredDeals.length === 0 && (
                <div className="glass" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                    <p>No offers found matching your criteria.</p>
                </div>
            )}

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
};

export default Shops;
