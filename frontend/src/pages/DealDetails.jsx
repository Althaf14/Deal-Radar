import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import dealService from '../services/dealService';
import trackingService from '../services/trackingService';
import { MapPin, Star, Tag, ChevronLeft, Ticket, Navigation, ExternalLink, Percent, Clock } from 'lucide-react';
import { getImageUrl } from '../config';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import reviewService from '../services/reviewService';
import StarRating from '../components/StarRating';

// Fix for Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const DealDetails = () => {
    const { id } = useParams();
    const { isAuthenticated } = useAuth();
    const [deal, setDeal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [address, setAddress] = useState('Fetching location details...');
    const [reviews, setReviews] = useState([]);
    const [newRating, setNewRating] = useState(0);
    const [newComment, setNewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [activeImageIdx, setActiveImageIdx] = useState(0);

    useEffect(() => {
        const fetchDeal = async () => {
            try {
                const data = await dealService.getDealById(id);
                setDeal(data);
            } catch (err) {
                setError('Deal not found or expired.');
            } finally {
                setLoading(false);
            }
        };
        fetchDeal();
    }, [id]);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const data = await reviewService.getDealReviews(id);
                setReviews(data);
            } catch (err) {
                console.error("Failed to fetch reviews");
            }
        };
        if (id) fetchReviews();
    }, [id]);

    useEffect(() => {
        if (deal?.shopId?.location?.lat) {
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${deal.shopId.location.lat}&lon=${deal.shopId.location.lng}`)
                .then(res => res.json())
                .then(data => setAddress(data.display_name || 'Location details unavailable'))
                .catch(() => setAddress('Location details unavailable'));
        }
    }, [deal]);

    const handleClaim = async () => {
        if (!isAuthenticated) return toast.error("Please login to claim this deal.");
        try {
            await trackingService.trackDealView(id);
            toast.success("Deal Claimed! Visit the shop to use it.");
        } catch (err) {
            toast.error("Failed to track engagement.");
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) return toast.error("Please login to rate this product.");
        if (newRating < 1) return toast.error("Please select a rating.");

        setSubmitting(true);
        try {
            await reviewService.addReview({
                shopId: deal.shopId._id,
                dealId: id,
                rating: newRating,
                comment: newComment
            });
            toast.success("Review submitted successfully!");
            setNewComment('');
            // Refresh reviews and deal (for aggregate rating)
            const updatedReviews = await reviewService.getDealReviews(id);
            setReviews(updatedReviews);
            const updatedDeal = await dealService.getDealById(id);
            setDeal(updatedDeal);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to submit review.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '50px', height: '50px', border: '5px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
    );

    if (error || !deal) return (
        <div style={{ padding: '100px 20px', textAlign: 'center' }}>
            <h2 style={{ color: '#fb7185' }}>{error || 'Deal not found'}</h2>
            <Link to="/shops" style={{ color: '#6366f1', marginTop: '20px', display: 'block' }}>See all Offers</Link>
        </div>
    );

    const shop = deal.shopId;
    const primaryCategory = Array.isArray(shop.categories) ? shop.categories[0] : shop.category;
    
    // Support multiple images
    const images = deal.dealImages && deal.dealImages.length > 0 
        ? deal.dealImages 
        : (deal.dealImage ? [deal.dealImage] : []);
    
    const mainImage = images.length > 0 
        ? getImageUrl(images[activeImageIdx], 'DEAL', primaryCategory)
        : getImageUrl(shop.shopImage || '', 'SHOP', primaryCategory);

    return (
        <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
            <Link to="/shops" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', textDecoration: 'none', marginBottom: '32px', fontWeight: '500' }}>
                <ChevronLeft size={20} /> Back to Offers
            </Link>

            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '40px' }}>
                {/* Product Section */}
                <section>
                    <div className="glass" style={{ padding: '0', overflow: 'hidden', marginBottom: '30px' }}>
                        <div style={{ width: '100%', height: '450px', background: '#1e293b', position: 'relative' }}>
                            <img src={mainImage} alt={deal.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        
                        {images.length > 1 && (
                            <div style={{ display: 'flex', gap: '10px', padding: '15px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto' }}>
                                {images.map((img, idx) => (
                                    <div 
                                        key={idx} 
                                        onClick={() => setActiveImageIdx(idx)}
                                        style={{ 
                                            width: '80px', 
                                            height: '60px', 
                                            borderRadius: '8px', 
                                            overflow: 'hidden', 
                                            cursor: 'pointer',
                                            border: activeImageIdx === idx ? '2px solid #6366f1' : '2px solid transparent',
                                            opacity: activeImageIdx === idx ? 1 : 0.6,
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <img src={getImageUrl(img, 'DEAL', primaryCategory)} alt={`${deal.title} ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                ))}
                            </div>
                        )}

                        <div style={{ padding: '40px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                <div>
                                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>{deal.title}</h1>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8' }}>
                                            <Tag size={16} /> <span>{primaryCategory}</span>
                                            <span>•</span>
                                            <Clock size={16} /> <span>Ends: {new Date(deal.endDate).toLocaleDateString()}</span>
                                        </div>
                                        {deal.rating > 0 && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(251, 191, 36, 0.1)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                                                <Star size={14} fill="#fbbf24" color="#fbbf24" />
                                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#fbbf24' }}>{deal.rating}</span>
                                                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>({deal.numReviews})</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div style={{ background: '#e11d48', color: 'white', padding: '12px 24px', borderRadius: '16px', fontWeight: '900', fontSize: '1.8rem', boxShadow: '0 8px 20px rgba(225, 29, 72, 0.4)' }}>
                                    {deal.discountPercentage}% OFF
                                </div>
                            </div>

                            <p style={{ fontSize: '1.1rem', lineHeight: '1.7', color: '#cbd5e1', marginBottom: '32px' }}>
                                {deal.description || "Grab this amazing deal before it expires! Visit the shop to claim your discount. Mention DealRadar at the counter."}
                            </p>

                            <button
                                onClick={handleClaim}
                                style={{
                                    width: '100%',
                                    padding: '18px',
                                    background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '16px',
                                    fontSize: '1.1rem',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    boxShadow: '0 8px 25px rgba(99, 102, 241, 0.4)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px'
                                }}
                            >
                                <Ticket size={24} /> Claim This Offer
                            </button>
                        </div>
                    </div>

                    {/* Shop Info Card */}
                    <div className="glass" style={{ padding: '30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ width: '60px', height: '60px', borderRadius: '12px', overflow: 'hidden', background: '#334155' }}>
                                <img src={getImageUrl(shop.shopImage, 'SHOP', primaryCategory)} alt={shop.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>{shop.name}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#94a3b8' }}>
                                    <Star size={14} fill="#fbbf24" color="#fbbf24" />
                                    <span>{shop.rating} Shop Rating</span>
                                </div>
                            </div>
                        </div>
                        <Link 
                            to={`/shops/${shop._id}`}
                            style={{ 
                                padding: '10px 20px', 
                                background: 'rgba(255,255,255,0.05)', 
                                color: 'white', 
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                fontWeight: '600',
                                fontSize: '0.9rem'
                            }}
                        >
                            View Storefront
                        </Link>
                    </div>

                    {/* Review Section */}
                    <div className="glass" style={{ padding: '30px', marginTop: '30px' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px' }}>Customer Ratings</h2>
                        
                        {/* Add Review Form */}
                        {isAuthenticated ? (
                            <form onSubmit={handleReviewSubmit} style={{ marginBottom: '40px', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px' }}>
                                <p style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '15px' }}>Rate this individual product</p>
                                <div style={{ marginBottom: '20px' }}>
                                    <StarRating rating={newRating} setRating={setNewRating} interactive={true} size={28} />
                                </div>
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Share your experience with this specific product..."
                                    style={{
                                        width: '100%',
                                        padding: '15px',
                                        background: '#0f172a',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        minHeight: '100px',
                                        marginBottom: '15px',
                                        outline: 'none'
                                    }}
                                />
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    style={{
                                        padding: '10px 24px',
                                        background: '#6366f1',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        cursor: submitting ? 'not-allowed' : 'pointer',
                                        opacity: submitting ? 0.7 : 1
                                    }}
                                >
                                    {submitting ? 'Submitting...' : 'Post Rating'}
                                </button>
                            </form>
                        ) : (
                            <div style={{ marginBottom: '40px', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', textAlign: 'center' }}>
                                <p style={{ color: '#94a3b8' }}>Please <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: '600' }}>Login</Link> to rate this product.</p>
                            </div>
                        )}

                        {/* Reviews List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {reviews.length > 0 ? (
                                reviews.map((rev) => (
                                    <div key={rev._id} style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem' }}>
                                                    {rev.userId?.name?.charAt(0) || 'U'}
                                                </div>
                                                <span style={{ fontWeight: '600' }}>{rev.userId?.name || 'Anonymous User'}</span>
                                            </div>
                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <StarRating rating={rev.rating} />
                                        {rev.comment && <p style={{ marginTop: '10px', color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.5' }}>{rev.comment}</p>}
                                    </div>
                                ))
                            ) : (
                                <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>No ratings yet. Be the first to rate this product!</p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Map Section */}
                <section>
                    <div className="glass" style={{ padding: '30px', position: 'sticky', top: '100px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                            <Navigation size={24} color="#6366f1" />
                            <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Find the Shop</h2>
                        </div>

                        <div style={{ height: '350px', width: '100%', borderRadius: '16px', overflow: 'hidden', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            {shop.location && (
                                <MapContainer 
                                    center={[shop.location.lat, shop.location.lng]} 
                                    zoom={15} 
                                    style={{ height: '100%', width: '100%' }}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <Marker position={[shop.location.lat, shop.location.lng]}>
                                        <Popup>{shop.name}</Popup>
                                    </Marker>
                                </MapContainer>
                            )}
                        </div>

                        <div style={{ color: '#cbd5e1', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '15px' }}>
                                <MapPin size={18} color="#6366f1" style={{ marginTop: '3px' }} />
                                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.5' }}>{address}</p>
                            </div>
                        </div>

                        <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${shop?.location?.lat},${shop?.location?.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '10px',
                                width: '100%',
                                padding: '16px',
                                background: '#10b981',
                                color: 'white',
                                textDecoration: 'none',
                                borderRadius: '12px',
                                fontWeight: '700',
                                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
                            }}
                        >
                            <ExternalLink size={20} /> Get Directions
                        </a>
                    </div>
                </section>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default DealDetails;
