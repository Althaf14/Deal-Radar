'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaStar, FaStore } from 'react-icons/fa';

export default function CustomerReviewsPage() {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Need an endpoint to get reviews BY USER
        // Currently /api/reviews gets by shopId
        // I should update /api/reviews to allow filtering by userId (derived from token) if no shopId is provided? 
        // Or create /api/user/reviews
        // For speed, let's assuming /api/reviews returns "my reviews" if no shop params? 
        // No, that's ambiguous. Let's create a quick client-side filter or fetch from a new endpoint.
        // Actually, let's modify the GET in /api/reviews/route.ts to allow fetching "my reviews" if a query param `my=true` is passed.
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            const res = await fetch('/api/reviews?my=true');
            const data = await res.json();
            setReviews(data.reviews || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading reviews...</div>;

    return (
        <div className="reviews-page">
            <div className="page-header">
                <h1>My Reviews</h1>
                <p>Feedback you have shared.</p>
            </div>

            {reviews.length === 0 ? (
                <div className="empty-state">
                    <p>You haven't posted any reviews yet.</p>
                </div>
            ) : (
                <div className="reviews-list">
                    {reviews.map(review => (
                        <div key={review._id} className="review-card">
                            <div className="review-header">
                                <Link href={`/shop/${review.shopId?._id}`} className="shop-link">
                                    <FaStore /> {review.shopId?.name || 'Unknown Shop'}
                                </Link>
                                <span className="date">{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="rating">
                                {[...Array(5)].map((_, i) => (
                                    <FaStar key={i} className={i < review.rating ? 'filled' : ''} />
                                ))}
                            </div>
                            <p>{review.comment}</p>
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
                .page-header { margin-bottom: 30px; }
                .reviews-list { display: grid; gap: 20px; }
                .review-card { background: var(--bg-card); padding: 20px; border-radius: var(--radius); border: 1px solid rgba(255,255,255,0.05); }
                .review-header { display: flex; justify-content: space-between; margin-bottom: 10px; }
                .shop-link { color: var(--primary-light); font-weight: bold; display: flex; align-items: center; gap: 8px; }
                .shop-link:hover { text-decoration: underline; }
                .date { color: var(--text-secondary); font-size: 0.85rem; }
                .rating { color: #4b5563; margin-bottom: 10px; }
                .rating .filled { color: #fbbf24; }
                .loading, .empty-state { text-align: center; color: var(--text-secondary); padding: 50px; }
            `}</style>
        </div>
    );
}
