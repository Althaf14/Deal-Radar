import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import shopService from '../services/shopService';
import api from '../services/api';
import trackingService from '../services/trackingService';
import reviewService from '../services/reviewService';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { Store, Star, MapPin, Tag, ChevronLeft, Ticket, Image as ImageIcon } from 'lucide-react';
import { getImageUrl } from '../config';
import StarRating from '../components/StarRating';

/**
 * ACADEMIC NOTE: Visual Consistency and User Engagement
 * Providing high-resolution banners on the Shop Details page reinforces 
 * brand identity. In hyper-local contexts, visual cues like the shop 
 * facade help users orient themselves. Furthermore, specific 'dealImage' 
 * assets act as visual 'click-bait', significantly improving conversion 
 * rates compared to textual descriptions alone.
 */

const ShopDetails = () => {
    const { id } = useParams();
    const { user, login, isAuthenticated } = useAuth();
    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [address, setAddress] = useState('Loading location...');
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
    const trackRef = useRef(false);

    const isWishlisted = user?.wishlist?.some(item => (typeof item === 'string' ? item : item._id) === id);

    const toggleWishlist = async () => {
        if (!isAuthenticated) {
            toast.error("Please login to save shops to your wishlist.");
            return;
        }

        const currentWishlistIds = (user.wishlist || []).map(item => typeof item === 'string' ? item : item._id);

        let newWishlist;
        if (isWishlisted) {
            newWishlist = currentWishlistIds.filter(itemId => itemId !== id);
        } else {
            newWishlist = [...currentWishlistIds, id];
        }

        try {
            const res = await api.put('/auth/profile', { wishlist: newWishlist });
            login(res.data);
        } catch (err) {
            console.error("Failed to update wishlist", err);
        }
    };

    useEffect(() => {
        const fetchShopData = async () => {
            try {
                const data = await shopService.getShopById(id);
                setShop(data);
                const reviewData = await reviewService.getShopReviews(id);
                setReviews(reviewData);
            } catch (err) {
                setError('Error retrieving shop data.');
            } finally {
                setLoading(false);
            }
        };
        fetchShopData();

        if (isAuthenticated && !trackRef.current) {
            trackingService.trackShopView(id)
                .then(() => { trackRef.current = true; })
                .catch(err => console.error('Tracking issue', err));
        }
    }, [id, isAuthenticated]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) return toast.error("Please login to leave a review");
        if (newReview.rating < 1) return toast.error("Please select a rating");
        try {
            await reviewService.addReview({ shopId: id, rating: newReview.rating, comment: newReview.comment });
            const reviewData = await reviewService.getShopReviews(id);
            setReviews(reviewData);
            setNewReview({ rating: 0, comment: '' });
            toast.success('Review submitted successfully!');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Error submitting review');
        }
    };

    const handleClaimDeal = async (e, dealId) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) {
            toast.error("Please login to claim this deal.");
            return;
        }
        try {
            await trackingService.trackDealView(dealId);
            toast.success("Deal Claimed! Visit the shop to use it.");
        } catch (err) {
            console.error("Tracking failed", err);
        }
    };

    // Reverse Geocoding to get address from coordinates
    useEffect(() => {
        if (shop?.location?.lat && shop?.location?.lng) {
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${shop.location.lat}&lon=${shop.location.lng}`)
                .then(res => res.json())
                .then(data => {
                    if (data.display_name) {
                        setAddress(data.display_name);
                    } else {
                        setAddress('Location details unavailable');
                    }
                })
                .catch(err => {
                    console.error("Geocoding error:", err);
                    setAddress('Location details unavailable');
                });
        }
    }, [shop]);

    if (loading) return (
        <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
    );

    if (error || !shop) return (
        <div style={{ padding: '100px 20px', textAlign: 'center' }}>
            <h2 style={{ color: '#fb7185' }}>{error || 'Shop not found'}</h2>
            <Link to="/shops" style={{ color: '#6366f1', marginTop: '20px', display: 'block' }}>Return to Shops</Link>
        </div>
    );

    return (
        <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
            <Link to="/shops" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', textDecoration: 'none', marginBottom: '32px', fontWeight: '500' }}>
                <ChevronLeft size={20} /> Back to Listings
            </Link>

            {/* Shop Hero Banner */}
            <div className="glass" style={{ padding: '0', overflow: 'hidden', marginBottom: '40px', position: 'relative' }}>
                <div style={{ width: '100%', height: '300px', background: '#1e293b' }}>
                    <img
                        src={getImageUrl(shop.shopImage, 'SHOP', shop.category)}
                        alt={shop.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                </div>
                <div style={{ padding: '40px', display: 'flex', gap: '30px', alignItems: 'flex-end', marginTop: '-60px' }}>
                    <div style={{
                        width: '120px',
                        height: '120px',
                        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                        borderRadius: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '6px solid #0f172a',
                        boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
                        zIndex: 2
                    }}>
                        <Store size={48} color="white" />
                    </div>
                    <div style={{ paddingBottom: '10px' }}>
                        <h1 style={{ fontSize: '3rem', fontWeight: '800', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{shop.name}</h1>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', color: '#cbd5e1' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Tag size={18} /> {shop.category}</span>
                            <span>•</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fbbf24' }}>
                                <Star size={18} fill="#fbbf24" />
                                <strong>{shop.rating} / 5.0 Rating</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
                <section>
                    <div className="glass" style={{ padding: '40px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                            <Ticket size={28} color="#22d3ee" />
                            <h2 style={{ fontSize: '1.8rem', fontWeight: '700' }}>Active Offers</h2>
                        </div>

                        {/* Deals Section */}
                        {shop.deals && shop.deals.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {shop.deals.map((deal, idx) => (
                                    <Link to={`/deals/${deal._id}`} key={deal._id || idx} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                                        <div style={{
                                            background: 'rgba(255, 255, 255, 0.03)',
                                            padding: '24px',
                                            borderRadius: '20px',
                                            border: '1px solid rgba(255, 255, 255, 0.05)',
                                            display: 'flex',
                                            gap: '24px',
                                            transition: 'transform 0.2s',
                                        }}
                                        onMouseOver={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                        onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                                        <div style={{ width: '120px', height: '120px', borderRadius: '16px', overflow: 'hidden', background: '#1e293b' }}>
                                            <img
                                                src={getImageUrl(deal.dealImage, 'DEAL', shop.category)}
                                                alt={deal.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                <h3 style={{ fontSize: '1.4rem', fontWeight: '700' }}>{deal.title}</h3>
                                                <span style={{ background: 'rgba(34, 211, 238, 0.1)', color: '#22d3ee', padding: '4px 12px', borderRadius: '20px', fontWeight: '800', fontSize: '1.25rem' }}>
                                                    {deal.discountPercentage}% OFF
                                                </span>
                                            </div>
                                            <p style={{ color: '#94a3b8', marginBottom: '16px' }}>{deal.description || "Limited time offer. Hurry while stocks last!"}</p>
                                            
                                            <button 
                                                onClick={(e) => handleClaimDeal(e, deal._id)}
                                                style={{
                                                    background: 'rgba(99, 102, 241, 0.1)',
                                                    border: '1px solid rgba(99, 102, 241, 0.2)',
                                                    color: '#818cf8',
                                                    padding: '8px 16px',
                                                    borderRadius: '10px',
                                                    fontSize: '13px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer',
                                                    marginBottom: '16px',
                                                    transition: 'all 0.2s',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}
                                                onMouseOver={e => {
                                                    e.currentTarget.style.background = '#6366f1';
                                                    e.currentTarget.style.color = 'white';
                                                }}
                                                onMouseOut={e => {
                                                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)';
                                                    e.currentTarget.style.color = '#818cf8';
                                                }}
                                            >
                                                <Ticket size={14} /> Claim Deal
                                            </button>

                                            <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#64748b' }}>
                                                <span>Ends: {new Date(deal.endDate).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                            </div>
                        ) : (
                            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '30px', borderRadius: '16px', textAlign: 'center', border: '1px dashed rgba(255, 255, 255, 0.1)' }}>
                                <p style={{ color: '#94a3b8' }}>No active promotions right now, but we'll notify you as soon as they drop.</p>
                            </div>
                        )}
                    </div>
                </section>

                <section>
                    <div className="glass" style={{ padding: '30px', marginBottom: '30px' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '20px' }}>Location Details</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#cbd5e1', marginBottom: '20px' }}>
                            <MapPin size={24} color="#6366f1" />
                            <div>
                                <p style={{ margin: 0, fontWeight: '600' }}>{shop.city || 'Shop Location'}</p>
                                <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: '1.4' }}>{address}</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${shop.location.lat},${shop.location.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    background: '#10b981',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
                                    transition: 'all 0.2s',
                                    textDecoration: 'none',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxSizing: 'border-box'
                                }}
                            >
                                <MapPin size={18} /> Get Directions
                            </a>
                            <button
                                onClick={toggleWishlist}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    background: isWishlisted ? 'rgba(255, 255, 255, 0.1)' : 'linear-gradient(90deg, #6366f1, #a855f7)',
                                    color: 'white',
                                    border: isWishlisted ? '1px solid rgba(255,255,255,0.2)' : 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    boxShadow: isWishlisted ? 'none' : '0 4px 15px rgba(99, 102, 241, 0.3)',
                                    transition: 'all 0.2s',
                                    boxSizing: 'border-box'
                                }}
                            >
                                {isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                            </button>
                        </div>
                    </div>
                </section>
            </div>

            {/* Reviews Section */}
            <div className="glass" style={{ padding: '40px', marginTop: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
                    <Star size={28} color="#fbbf24" fill="#fbbf24" />
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '700' }}>Customer Reviews</h2>
                </div>

                {isAuthenticated && (
                    <form onSubmit={handleReviewSubmit} style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '20px', borderRadius: '16px', marginBottom: '30px' }}>
                        <h3 style={{ marginBottom: '15px' }}>Leave a Review</h3>
                        <div style={{ marginBottom: '15px' }}>
                            <StarRating 
                                rating={newReview.rating} 
                                setRating={(val) => setNewReview({ ...newReview, rating: val })} 
                                interactive={true} 
                                size={24}
                            />
                        </div>
                        <textarea
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            placeholder="Share your experience..."
                            style={{ width: '100%', padding: '15px', borderRadius: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', marginBottom: '15px', minHeight: '100px' }}
                            required
                        ></textarea>
                        <button type="submit" style={{ padding: '10px 20px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                            Submit Review
                        </button>
                    </form>
                )}

                {reviews.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {reviews.map(review => (
                            <div key={review._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <strong style={{ fontSize: '1.1rem' }}>{review.userId.name}</strong>
                                    <StarRating rating={review.rating || 0} />
                                </div>
                                <p style={{ color: '#cbd5e1' }}>{review.comment}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: '#94a3b8' }}>No reviews yet. Be the first to share your experience!</p>
                )}
            </div>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
};

export default ShopDetails;
