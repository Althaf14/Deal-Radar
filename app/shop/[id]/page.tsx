'use client';

import { useState, useEffect, use } from 'react';
import { FaMapMarkerAlt, FaStar, FaHeart, FaRegHeart, FaPhone } from 'react-icons/fa';
import Link from 'next/link';

export default function ShopDetailPage({ params }: { params: Promise<{ id: string }> }) {
    // Next.js 15: params is a Promise
    const [shopId, setShopId] = useState<string>('');
    useEffect(() => {
        params.then(p => setShopId(p.id));
    }, [params]);

    const [shop, setShop] = useState<any>(null);
    const [deals, setDeals] = useState<any[]>([]);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);

    useEffect(() => {
        if (shopId) {
            fetchShopData();
            checkWishlistStatus();
        }
    }, [shopId]);

    const fetchShopData = async () => {
        try {
            // Fetch Shop Details (reuse public search API or create specific GET by ID)
            // Creating a specific GET by ID is better, but for speed let's use search API if it supports ID or just direct fetch if I make one.
            // Actually, I haven't made a public GET /api/shop/[id] yet. I only made /api/shop (owner).
            // I should assume I need to make a quick GET route or use search.
            // Let's make a quick helper fetch here that queries the search API with a filter or I'll create the endpoint.
            // BETTER: Create /api/shops/[id] route first? Or just fetch everything here.
            // Let's implement /api/shops/[id]/route.ts quickly in the next step. 
            // For now, I will write the fetch logic assuming the endpoint exists.

            const [shopRes, dealsRes, reviewsRes] = await Promise.all([
                fetch(`/api/shops/${shopId}`),
                fetch(`/api/shops/${shopId}/deals`),
                fetch(`/api/reviews?shopId=${shopId}`)
            ]);

            if (shopRes.ok) {
                const data = await shopRes.json();
                setShop(data.shop);
            }
            if (dealsRes.ok) {
                const data = await dealsRes.json();
                setDeals(data.deals || []);
            }
            if (reviewsRes.ok) {
                const data = await reviewsRes.json();
                setReviews(data.reviews || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const checkWishlistStatus = async () => {
        // This would require checking the user's wishlist
        const res = await fetch('/api/user/wishlist');
        if (res.ok) {
            const data = await res.json();
            const exists = data.wishlist?.some((s: any) => s._id === shopId);
            setIsWishlisted(!!exists);
        }
    };

    const toggleWishlist = async () => {
        const res = await fetch('/api/user/wishlist', {
            method: 'POST',
            body: JSON.stringify({ shopId })
        });
        if (res.ok) {
            setIsWishlisted(!isWishlisted);
        } else {
            // Probably not logged in -> Redirect?
            window.location.href = '/login';
        }
    };

    const submitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingReview(true);
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                body: JSON.stringify({ shopId, ...reviewForm })
            });
            if (res.ok) {
                setReviewForm({ rating: 5, comment: '' });
                // Refresh reviews
                const reviewsRes = await fetch(`/api/reviews?shopId=${shopId}`);
                const data = await reviewsRes.json();
                setReviews(data.reviews || []);
            } else {
                window.location.href = '/login';
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSubmittingReview(false);
        }
    };

    if (!shopId || loading) return <div className="loading-screen">Loading Shop...</div>;
    if (!shop) return <div className="error-screen">Shop not found</div>;

    return (
        <div className="shop-detail-page">
            <div className="hero-banner" style={{ backgroundImage: `url(${shop.images[0] || '/placeholder-shop.jpg'})` }}>
                <div className="overlay">
                    <div className="container hero-content">
                        <h1>{shop.name}</h1>
                        <p className="category">{shop.category}</p>
                        <div className="badges">
                            <span className="rating-badge"><FaStar /> {shop.ratingAvg || 'New'} ({shop.ratingCount || 0} reviews)</span>
                            <button className={`wishlist-btn ${isWishlisted ? 'active' : ''}`} onClick={toggleWishlist}>
                                {isWishlisted ? <FaHeart /> : <FaRegHeart />} {isWishlisted ? 'Saved' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container content-grid">
                <div className="main-col">
                    <section className="section">
                        <h2>About</h2>
                        <p>{shop.description || 'No description available.'}</p>
                        <div className="info-row">
                            <span><FaMapMarkerAlt /> {shop.address}</span>
                            {shop.phone && <span><FaPhone /> {shop.phone}</span>}
                        </div>
                    </section>

                    <section className="section">
                        <h2>Active Deals</h2>
                        <div className="deals-grid">
                            {deals.length === 0 ? <p>No active deals at the moment.</p> : (
                                deals.map(deal => (
                                    <div key={deal._id} className="deal-card">
                                        <div className="deal-tag">-{deal.discountPercentage}%</div>
                                        <h3>{deal.title}</h3>
                                        <p>{deal.description}</p>
                                        <div className="prices">
                                            {deal.originalPrice && <span className="original">${deal.originalPrice}</span>}
                                            <span className="price">${deal.discountedPrice || 'Check in store'}</span>
                                        </div>
                                        <div className="validity">Valid until {new Date(deal.endDate).toLocaleDateString()}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="section reviews-section">
                        <h2>Reviews</h2>

                        <form onSubmit={submitReview} className="review-form">
                            <h3>Write a Review</h3>
                            <div className="form-group">
                                <label>Rating</label>
                                <select value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>
                                    <option value="5">5 - Excellent</option>
                                    <option value="4">4 - Very Good</option>
                                    <option value="3">3 - Good</option>
                                    <option value="2">2 - Fair</option>
                                    <option value="1">1 - Poor</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <textarea
                                    placeholder="Share your experience..."
                                    value={reviewForm.comment}
                                    onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    required
                                />
                            </div>
                            <button className="btn btn-primary" disabled={submittingReview}>
                                {submittingReview ? 'Posting...' : 'Post Review'}
                            </button>
                        </form>

                        <div className="reviews-list">
                            {reviews.map(review => (
                                <div key={review._id} className="review-card">
                                    <div className="review-header">
                                        <strong>{review.userId?.name || 'Anonymous'}</strong>
                                        <span className="stars">
                                            {[...Array(5)].map((_, i) => (
                                                <FaStar key={i} className={i < review.rating ? 'filled' : ''} />
                                            ))}
                                        </span>
                                    </div>
                                    <p>{review.comment}</p>
                                    <span className="date">{new Date(review.createdAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            <style jsx>{`
                .hero-banner {
                    height: 300px;
                    background-size: cover;
                    background-position: center;
                    position: relative;
                }
                .overlay {
                    background: linear-gradient(to top, var(--bg-dark), transparent);
                    height: 100%;
                    display: flex;
                    align-items: flex-end;
                    padding-bottom: 40px;
                }
                .hero-content h1 { font-size: 3rem; margin-bottom: 5px; }
                .category { color: var(--primary-light); margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
                .badges { display: flex; gap: 15px; align-items: center; }
                .rating-badge { background: #fbbf24; color: black; padding: 5px 12px; border-radius: 20px; font-weight: bold; display: flex; align-items: center; gap: 5px; }
                .wishlist-btn { background: rgba(255,255,255,0.1); color: white; padding: 5px 15px; border-radius: 20px; display: flex; align-items: center; gap: 5px; border: 1px solid rgba(255,255,255,0.2); transition: all 0.2s; }
                .wishlist-btn:hover, .wishlist-btn.active { background: var(--accent-color); border-color: var(--accent-color); }
                
                .content-grid { margin-top: 40px; padding-bottom: 80px; }
                .section { margin-bottom: 50px; }
                .section h2 { margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; }
                .info-row { display: flex; gap: 20px; color: var(--text-secondary); margin-top: 15px; }
                .info-row span { display: flex; align-items: center; gap: 8px; }

                .deals-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
                .deal-card { background: var(--bg-card); padding: 20px; border-radius: var(--radius); border: 1px solid rgba(255,255,255,0.05); position: relative; overflow: hidden; }
                .deal-tag { position: absolute; top: 10px; right: 10px; background: var(--accent-color); color: white; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 0.8rem; }
                .deal-card h3 { margin-bottom: 10px; padding-right: 40px; }
                .deal-card p { color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 15px; }
                .prices { font-size: 1.1rem; font-weight: bold; margin-bottom: 5px; }
                .original { text-decoration: line-through; color: var(--text-secondary); margin-right: 10px; font-size: 0.9rem; }
                .validity { font-size: 0.8rem; color: var(--text-secondary); font-style: italic; }

                .review-form { background: var(--bg-card); padding: 20px; border-radius: var(--radius); margin-bottom: 30px; }
                .review-form h3 { margin-bottom: 15px; font-size: 1.1rem; }
                .review-form textarea { width: 100%; background: var(--bg-input); border: none; color: white; padding: 10px; border-radius: 8px; min-height: 80px; margin-bottom: 10px; }
                .review-form select { background: var(--bg-input); color: white; border: none; padding: 8px; border-radius: 8px; margin-bottom: 10px; }

                .reviews-list { display: flex; flex-direction: column; gap: 15px; }
                .review-card { background: var(--bg-card); padding: 15px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); }
                .review-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
                .stars .filled { color: #fbbf24; }
                .stars { color: #4b5563; }
                .date { font-size: 0.8rem; color: var(--text-secondary); display: block; margin-top: 10px; }

                .loading-screen, .error-screen { text-align: center; padding: 100px; font-size: 1.5rem; color: var(--text-secondary); }
            `}</style>
        </div>
    );
}
