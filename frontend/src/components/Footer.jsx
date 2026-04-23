import React from 'react';
import { Link } from 'react-router-dom';
import { Radar, Instagram, Twitter, Github, Heart, Store, Ticket, User, MessageSquare } from 'lucide-react';

const Footer = () => {
    const footerStyle = {
        marginTop: 'auto',
        padding: '60px 20px 40px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(20px)'
    };

    const containerStyle = {
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1.5fr 1fr 1fr',
        gap: '40px'
    };

    const sectionTitleStyle = {
        color: '#fff',
        fontSize: '18px',
        fontWeight: '700',
        marginBottom: '24px'
    };

    const linkStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: '#94a3b8',
        textDecoration: 'none',
        fontSize: '14px',
        marginBottom: '12px',
        transition: 'color 0.2s'
    };

    const handleHover = (e, color) => {
        e.target.style.color = color || '#22d3ee';
    };

    const handleLeave = (e) => {
        e.target.style.color = '#94a3b8';
    };

    return (
        <footer style={footerStyle}>
            <div style={containerStyle} className="footer-container">
                {/* Brand Section */}
                <div>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '20px' }}>
                        <div style={{ padding: '8px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '12px' }}>
                            <Radar color="white" size={24} />
                        </div>
                        <span style={{ fontSize: '22px', fontWeight: '800', background: 'linear-gradient(90deg, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            DealRadar
                        </span>
                    </Link>
                    <p style={{ color: '#64748b', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
                        Discover the best local deals and hidden gems in your neighborhood. Connecting savvy shoppers with amazing local businesses.
                    </p>
                </div>

                {/* Discovery */}
                <div>
                    <h4 style={sectionTitleStyle}>Discovery</h4>
                    <Link to="/shops" style={linkStyle} onMouseEnter={handleHover} onMouseLeave={handleLeave}>
                        <Store size={16} /> Explore Shops
                    </Link>
                    <Link to="/shops?sort=trending" style={linkStyle} onMouseEnter={handleHover} onMouseLeave={handleLeave}>
                        <Ticket size={16} /> Trending Offers
                    </Link>
                    <Link to="/" style={linkStyle} onMouseEnter={handleHover} onMouseLeave={handleLeave}>
                        <Radar size={16} /> Nearby Deals
                    </Link>
                </div>

                {/* Account */}
                <div>
                    <h4 style={sectionTitleStyle}>Account</h4>
                    <Link to="/profile" style={linkStyle} onMouseEnter={handleHover} onMouseLeave={handleLeave}>
                        <User size={16} /> My Profile
                    </Link>
                    <Link to="/wishlist" style={linkStyle} onMouseEnter={handleHover} onMouseLeave={handleLeave}>
                        <Heart size={16} /> Saved Shops
                    </Link>
                    <Link to="/activity" style={linkStyle} onMouseEnter={handleHover} onMouseLeave={handleLeave}>
                        <MessageSquare size={16} /> My Activity
                    </Link>
                </div>
            </div>

            <div style={{ maxWidth: '1200px', margin: '60px auto 0', padding: '20px 0', borderTop: '1px solid rgba(255, 255, 255, 0.05)', textAlign: 'center' }}>
                <p style={{ color: '#64748b', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                    Made with <Heart size={12} color="#f43f5e" fill="#f43f5e" /> for the community. © 2026 DealRadar.
                </p>
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .footer-container {
                        grid-template-columns: 1fr 1fr !important;
                        gap: 30px !important;
                    }
                }
                @media (max-width: 600px) {
                    .footer-container {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </footer>
    );
};

export default Footer;
