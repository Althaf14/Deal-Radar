'use client';

import { useState, useEffect } from 'react';
import { FaSearch, FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import Link from 'next/link';

interface HomeClientProps {
    showHero?: boolean;
}

export default function HomeClient({ showHero = true }: HomeClientProps) {
    interface Shop {
        _id: string;
        name: string;
        images: string[];
        ratingAvg?: number;
        category: string;
        address: string;
    }

    const [shops, setShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
    const [radius, setRadius] = useState(10);
    const [category, setCategory] = useState('');
    const [debouncedCategory, setDebouncedCategory] = useState(category);
    const [error, setError] = useState('');

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedCategory(category);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [category]);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setLocation({
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude
                    });
                },
                (err) => {
                    console.error(err);
                    setError('Please enable location services to find shops near you.');
                    setLoading(false);
                }
            );
        } else {
            setError('Geolocation is not supported by your browser.');
            setLoading(false);
        }
    }, []);

    const [recommendations, setRecommendations] = useState<Shop[]>([]);

    useEffect(() => {
        if (location) {
            fetchShops();
            fetchRecommendations();
        }
    }, [location, radius, debouncedCategory]);

    const fetchRecommendations = async () => {
        if (!location) return;
        try {
            const query = new URLSearchParams({
                lat: location.lat.toString(),
                lng: location.lng.toString(),
                limit: '4'
            });
            const res = await fetch(`/api/shops/recommendations?${query}`);
            const data = await res.json();
            setRecommendations(data.shops || []);
        } catch (err) {
            console.error('Failed to fetch recommendations', err);
        }
    };

    const fetchShops = async () => {
        setLoading(true);
        // Log search history if category is present and we're not just initial loading
        if (debouncedCategory && debouncedCategory.length > 2) {
            // Fire and forget preference logging
            fetch('/api/user/preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ term: debouncedCategory })
            }).catch(err => console.error('Pref log error', err));
        }

        try {
            const query = new URLSearchParams({
                lat: location!.lat.toString(),
                lng: location!.lng.toString(),
                radius: radius.toString(),
                ...(debouncedCategory && { category: debouncedCategory })
            });
            const res = await fetch(`/api/shops-search?${query}`);
            const data = await res.json();
            setShops(data.shops || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home-page">
            {showHero && (
                <section className="hero">
                    <div className="container">
                        <h1>Find the Best <span className="highlight">Local Deals</span></h1>
                        <p>Discover shops, offers, and discounts right in your neighborhood.</p>

                        <div className="search-bar">
                            <div className="input-group">
                                <FaSearch className="icon" />
                                <input
                                    type="text"
                                    placeholder="Search category (e.g. Shoes, Food)..."
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                />
                            </div>
                            <div className="radius-control">
                                <label>Distance: {radius}km</label>
                                <input
                                    type="range"
                                    min="1"
                                    max="50"
                                    value={radius}
                                    onChange={(e) => setRadius(Number(e.target.value))}
                                />
                            </div>
                        </div>
                        {error && <p className="error-msg">{error}</p>}
                    </div>
                </section>
            )}

            {!showHero && (
                <section className="container search-header-compact">
                    <h1>Explore Shops</h1>
                    <div className="search-bar compact">
                        <div className="input-group">
                            <FaSearch className="icon" />
                            <input
                                type="text"
                                placeholder="Search category..."
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            />
                        </div>
                        <div className="radius-control">
                            <label>Distance: {radius}km</label>
                            <input
                                type="range"
                                min="1"
                                max="50"
                                value={radius}
                                onChange={(e) => setRadius(Number(e.target.value))}
                            />
                        </div>
                    </div>
                </section>
            )}


            <section className="shops-section container">
                <h2>Shops Near You</h2>

                {loading ? (
                    <div className="loading">Loading shops near you...</div>
                ) : shops.length === 0 ? (
                    <div className="empty-state">
                        <p>No shops found nearby. Try increasing the radius.</p>
                    </div>
                ) : (
                    <div className="shops-grid">
                        {shops.map((shop) => (
                            <Link href={`/shop/${shop._id}`} key={shop._id} className="shop-card">
                                <div className="shop-image" style={{ backgroundImage: `url(${shop.images[0] || '/placeholder-shop.jpg'})` }}></div>
                                <div className="shop-info">
                                    <div className="shop-header">
                                        <h3>{shop.name}</h3>
                                        <div className="rating">
                                            <FaStar className="star" />
                                            <span>{shop.ratingAvg || 'New'}</span>
                                        </div>
                                    </div>
                                    <p className="category">{shop.category}</p>
                                    <p className="address"><FaMapMarkerAlt /> {shop.address}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <style jsx>{`
                .hero {
                    padding: 80px 0;
                    text-align: center;
                    background: radial-gradient(circle at center, rgba(109, 40, 217, 0.2) 0%, transparent 70%);
                }
                h1 {
                    font-size: 3.5rem;
                    margin-bottom: 20px;
                }
                .highlight {
                    background: linear-gradient(to right, var(--primary-light), var(--accent-color));
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .hero p {
                    font-size: 1.2rem;
                    color: var(--text-secondary);
                    max-width: 600px;
                    margin: 0 auto 40px;
                }
                .search-bar {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 20px;
                    background: var(--bg-card);
                    padding: 20px;
                    border-radius: var(--radius);
                    border: 1px solid rgba(255,255,255,0.1);
                    max-width: 800px;
                    margin: 0 auto;
                    flex-wrap: wrap;
                }
                .input-group {
                    display: flex;
                    align-items: center;
                    background: var(--bg-input);
                    border-radius: var(--radius);
                    padding: 0 15px;
                    flex: 1;
                    min-width: 250px;
                }
                .input-group input {
                    background: transparent;
                    border: none;
                    color: white;
                    padding: 15px;
                    width: 100%;
                    outline: none;
                }
                .input-group .icon {
                    color: var(--text-secondary);
                }
                .radius-control {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    color: var(--text-secondary);
                }
                
                .shops-section {
                    padding: 50px 20px;
                }
                .shops-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                    gap: 30px;
                    margin-top: 30px;
                }
                .shop-card {
                    background: var(--bg-card);
                    border-radius: var(--radius);
                    overflow: hidden;
                    border: 1px solid rgba(255,255,255,0.05);
                    transition: transform 0.2s;
                }
                .shop-card:hover {
                    transform: translateY(-5px);
                    border-color: var(--primary-light);
                }
                .shop-image {
                    height: 180px;
                    background-size: cover;
                    background-position: center;
                    background-color: var(--bg-input);
                }
                .shop-info {
                    padding: 20px;
                }
                .shop-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 5px;
                }
                .shop-header h3 {
                    font-size: 1.2rem;
                    color: white;
                }
                .rating {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    color: #fbbf24;
                    font-weight: bold;
                    font-size: 0.9rem;
                }
                .category {
                    color: var(--primary-light);
                    font-size: 0.9rem;
                    margin-bottom: 10px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    font-weight: 600;
                }
                .address {
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }
                .loading, .empty-state {
                    text-align: center;
                    padding: 50px;
                    color: var(--text-secondary);
                }
                .error-msg {
                    color: #ef4444;
                    margin-top: 10px;
                }

                .recommendations-section {
                    margin-top: 40px;
                    margin-bottom: -20px;
                }
                .section-header {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 20px;
                }
                .badge {
                    background: rgba(139, 92, 246, 0.1);
                    color: var(--primary-light);
                    padding: 4px 10px;
                    border-radius: 12px;
                    font-size: 0.8rem;
                    border: 1px solid rgba(139, 92, 246, 0.3);
                }
                .shop-card.recommended {
                    border: 1px solid rgba(139, 92, 246, 0.3);
                    box-shadow: 0 0 15px rgba(139, 92, 246, 0.1);
                }
                .rec-tag {
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    background: var(--primary-color);
                    color: white;
                    padding: 4px 10px;
                    border-radius: 4px;
                    font-size: 0.7rem;
                    font-weight: bold;
                    text-transform: uppercase;
                }
            `}</style>
        </div >
    );
}
