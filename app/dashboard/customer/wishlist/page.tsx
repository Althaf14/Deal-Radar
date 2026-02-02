'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaHeart, FaMapMarkerAlt, FaStar, FaTrash } from 'react-icons/fa';

export default function WishlistPage() {
    const [wishlist, setWishlist] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWishlist();
    }, []);

    const fetchWishlist = async () => {
        try {
            // We need a new API endpoint to get populated wishlist
            // For now, let's assume I need to create it or similar
            // Let's create a specific GET endpoint or reuse something
            // Wait, I haven't created a GET wishlist endpoint yet, only POST toggle.
            // I should probably add GET to /api/user/wishlist/route.ts or similar.
            // For now, I'll mock it or better, I will quick-fix the API in the next step.
            // Let's assume the API exists at /api/user/wishlist
            const res = await fetch('/api/user/wishlist');
            const data = await res.json();
            if (res.ok) {
                setWishlist(data.wishlist || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const removeFromWishlist = async (e: React.MouseEvent, shopId: string) => {
        e.preventDefault(); // Prevent navigation if clicked on card
        try {
            const res = await fetch('/api/user/wishlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ shopId })
            });
            if (res.ok) {
                setWishlist(prev => prev.filter(shop => shop._id !== shopId));
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="loading">Loading your favorites...</div>;

    return (
        <div className="wishlist-page">
            <div className="page-header">
                <h1>My Wishlist</h1>
                <p>Shops you have saved for later.</p>
            </div>

            {wishlist.length === 0 ? (
                <div className="empty-state">
                    <FaHeart className="empty-icon" />
                    <p>Your wishlist is empty.</p>
                    <Link href="/" className="btn btn-primary">Discover Shops</Link>
                </div>
            ) : (
                <div className="shops-grid">
                    {wishlist.map((shop) => (
                        <Link href={`/shop/${shop._id}`} key={shop._id} className="shop-card">
                            <div className="shop-image" style={{ backgroundImage: `url(${shop.images[0] || '/placeholder-shop.jpg'})` }}></div>
                            <div className="shop-info">
                                <div className="shop-header">
                                    <h3>{shop.name}</h3>
                                    <button
                                        className="remove-btn"
                                        onClick={(e) => removeFromWishlist(e, shop._id)}
                                        title="Remove from wishlist"
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                                <div className="rating">
                                    <FaStar className="star" />
                                    <span>{shop.ratingAvg || 'New'}</span>
                                </div>
                                <p className="category">{shop.category}</p>
                                <p className="address"><FaMapMarkerAlt /> {shop.address}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <style jsx>{`
                .page-header { margin-bottom: 30px; }
                .page-header h1 { font-size: 1.8rem; margin-bottom: 5px; }
                .page-header p { color: var(--text-secondary); }

                .empty-state {
                    text-align: center;
                    padding: 60px;
                    background: var(--bg-card);
                    border-radius: var(--radius);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 15px;
                }
                .empty-icon {
                    font-size: 3rem;
                    color: rgba(255,255,255,0.1);
                }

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
                    position: relative;
                }
                .shop-card:hover {
                    transform: translateY(-5px);
                    border-color: var(--primary-light);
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
                    flex: 1;
                }
                .remove-btn {
                    background: none;
                    color: #ef4444;
                    opacity: 0.6;
                    padding: 5px;
                    transition: all 0.2s;
                }
                .remove-btn:hover {
                    opacity: 1;
                    background: rgba(239, 68, 68, 0.1);
                    border-radius: 5px;
                }
                .rating {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    color: #fbbf24;
                    font-weight: bold;
                    font-size: 0.9rem;
                    margin-bottom: 5px;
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
                .loading {
                    text-align: center;
                    padding: 50px;
                    color: var(--text-secondary);
                }
            `}</style>
        </div>
    );
}
