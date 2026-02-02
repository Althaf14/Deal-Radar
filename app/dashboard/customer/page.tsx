'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaStar, FaMapMarkerAlt, FaMagic } from 'react-icons/fa';

export default function CustomerDashboard() {
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [reason, setReason] = useState('Loading...');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        try {
            const res = await fetch('/api/user/recommendations');
            const data = await res.json();
            setRecommendations(data.recommendations || []);
            setReason(data.reason || '');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="customer-home">
            <div className="welcome-banner">
                <h1>Hello!</h1>
                <p>Here are some shops handpicked for you based on your interests.</p>
            </div>

            <div className="section-header">
                <FaMagic className="icon" />
                <h2>{loading ? 'Finding gems...' : reason}</h2>
            </div>

            {loading ? (
                <div className="loading">Analyzing your preferences...</div>
            ) : recommendations.length === 0 ? (
                <div className="empty-state">
                    <p>We need more data to recommend shops. Explore and favorite some shops first!</p>
                    <Link href="/" className="btn btn-primary">Explore Shops</Link>
                </div>
            ) : (
                <div className="shops-grid">
                    {recommendations.map((shop) => (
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

            <style jsx>{`
                .welcome-banner {
                    margin-bottom: 40px;
                }
                .welcome-banner h1 { font-size: 2.5rem; margin-bottom: 10px; }
                .welcome-banner p { color: var(--text-secondary); font-size: 1.1rem; }
                
                .section-header {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 20px;
                    color: var(--accent-color);
                }
                .section-header h2 { font-size: 1.5rem; }
                .section-header .icon { font-size: 1.5rem; }
                
                .shops-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 25px;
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
                    border-color: var(--accent-color);
                }
                .shop-image {
                    height: 160px;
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
                    font-size: 1.1rem;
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
                    font-size: 0.85rem;
                    margin-bottom: 10px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    font-weight: 600;
                }
                .address {
                    color: var(--text-secondary);
                    font-size: 0.85rem;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }
                .loading, .empty-state {
                    text-align: center;
                    padding: 50px;
                    color: var(--text-secondary);
                    background: var(--bg-card);
                    border-radius: var(--radius);
                    margin-top: 20px;
                }
                .empty-state .btn {
                    display: inline-block;
                    margin-top: 20px;
                }
            `}</style>
        </div>
    );
}
