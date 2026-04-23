import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    Radar, Store, LogIn, UserPlus, LogOut, Home as HomeIcon, 
    UserCircle, ShieldCheck, Heart, Activity, HelpCircle, Ticket
} from 'lucide-react';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    // ACADEMIC NOTE: RBAC in Navigation
    // We conditionally render links based on the user's role.
    // This reduces cognitive load for customers and provides a dedicated workspace for business owners.
    const isShopOwner = user?.role === 'shop';
    const isAdmin = user?.role === 'admin';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navStyle = {
        position: 'sticky',
        top: '20px',
        zIndex: 1000,
        margin: '0 20px',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    };

    const logoStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '24px',
        fontWeight: '700',
        color: '#fff',
        textDecoration: 'none',
        background: 'linear-gradient(90deg, #6366f1, #a855f7)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
    };

    const linkGroupStyle = {
        display: 'flex',
        gap: '30px',
        alignItems: 'center',
    };

    const getLinkStyle = (path) => {
        const isActive = path.includes('?') 
            ? (location.pathname + location.search) === path
            : location.pathname === path;
            
        return {
            color: isActive ? '#22d3ee' : '#cbd5e1',
            textDecoration: 'none',
            fontSize: '15px',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'color 0.2s',
        };
    };

    return (
        <nav style={navStyle} className="glass">
            <Link to="/" style={logoStyle}>
                <Radar size={28} color="#6366f1" />
                DealRadar
            </Link>

            <div style={linkGroupStyle}>
                {isAuthenticated && (
                    <>
                        <Link to="/" style={getLinkStyle('/')}>
                            <HomeIcon size={18} /> Home
                        </Link>
                        <Link to="/shops" style={getLinkStyle('/shops')}>
                            <Ticket size={18} /> Offers
                        </Link>
                        
                        {/* Only show customer features to non-business users */}
                        {!isShopOwner && !isAdmin && (
                            <>
                                <Link to="/wishlist" style={getLinkStyle('/wishlist')}>
                                    <Heart size={18} /> Wishlist
                                </Link>
                                <Link to="/activity" style={getLinkStyle('/activity')}>
                                    <Activity size={18} /> Activity
                                </Link>
                            </>
                        )}
                    </>
                )}

                {isAuthenticated ? (
                    <>
                        {isShopOwner && (
                            <Link to="/shop-dashboard" style={getLinkStyle('/shop-dashboard')}>
                                <Store size={18} /> Dashboard
                            </Link>
                        )}
                        {isAdmin && (
                            <Link to="/admin" style={getLinkStyle('/admin')}>
                                <ShieldCheck size={18} /> Admin Panel
                            </Link>
                        )}
                        <Link to="/profile" style={getLinkStyle('/profile')}>
                            <UserCircle size={18} /> Profile
                        </Link>
                        <button
                            onClick={handleLogout}
                            style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                color: '#fca5a5',
                                cursor: 'pointer',
                                padding: '8px 16px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontWeight: '500'
                            }}
                        >
                            <LogOut size={18} /> Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={getLinkStyle('/login')}>
                            <LogIn size={18} /> Login
                        </Link>
                        <Link
                            to="/register"
                            style={{
                                background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                                padding: '8px 20px',
                                borderRadius: '12px',
                                color: '#fff',
                                textDecoration: 'none',
                                fontWeight: '600',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <UserPlus size={18} /> Join Now
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
