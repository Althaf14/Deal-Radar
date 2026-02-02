'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { FaMapMarkerAlt, FaUserCircle } from 'react-icons/fa';

interface NavbarProps {
    user?: {
        name: string;
        role: string;
    } | null;
}

export default function Navbar({ user }: NavbarProps) {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="navbar">
            <div className="container nav-container">
                <Link href="/" className="logo">
                    <FaMapMarkerAlt className="logo-icon" />
                    <span>Deal Radar</span>
                </Link>

                <div className="nav-links">
                    <Link href="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
                    <Link href="/search" className={pathname === '/search' ? 'active' : ''}>Explore</Link>

                    {user ? (
                        <div className="user-menu" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            <div className="user-btn">
                                <FaUserCircle />
                                <span>{user.name}</span>
                            </div>
                            {isMenuOpen && (
                                <div className="dropdown">
                                    <div className="dropdown-header">
                                        <p className="role-badge">{user.role}</p>
                                    </div>
                                    <Link href="/dashboard">Dashboard</Link>
                                    <Link href={user.role === 'shop_owner' ? '/dashboard/shop' : '/dashboard/customer/profile'}>Profile</Link>
                                    <button onClick={() => {
                                        document.cookie = 'token=; Max-Age=0; path=/;';
                                        window.location.reload();
                                    }} className="logout-btn">Logout</button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link href="/login" className="btn btn-outline">Login</Link>
                            <Link href="/register" className="btn btn-primary">Sign Up</Link>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                .navbar {
                    height: var(--header-height);
                    background: rgba(15, 23, 42, 0.8);
                    backdrop-filter: blur(10px);
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                    position: sticky;
                    top: 0;
                    z-index: 100;
                }
                .nav-container {
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .logo {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 1.5rem;
                    font-weight: 800;
                    background: linear-gradient(to right, #fff, #94a3b8);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .logo-icon {
                    color: var(--primary-light);
                    font-size: 1.8rem;
                }
                .nav-links {
                    display: flex;
                    align-items: center;
                    gap: 30px;
                }
                .nav-links a {
                    font-weight: 500;
                    color: var(--text-secondary);
                    transition: color 0.2s;
                }
                .nav-links a:hover, .nav-links a.active {
                    color: white;
                }
                .auth-buttons {
                    display: flex;
                    gap: 15px;
                }
                .user-menu {
                    position: relative;
                    cursor: pointer;
                }
                .user-btn {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    background: var(--bg-input);
                    padding: 8px 16px;
                    border-radius: 20px;
                    border: 1px solid transparent;
                }
                .user-btn:hover {
                    border-color: var(--primary-light);
                }
                .dropdown {
                    position: absolute;
                    top: 120%;
                    right: 0;
                    background: var(--bg-card);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: var(--radius);
                    width: 200px;
                    padding: 10px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.5);
                }
                .dropdown a, .logout-btn {
                    display: block;
                    padding: 10px;
                    color: var(--text-secondary);
                    border-radius: 6px;
                    width: 100%;
                    text-align: left;
                    background: none;
                }
                .dropdown a:hover, .logout-btn:hover {
                    background: rgba(255,255,255,0.05);
                    color: white;
                }
                .logout-btn {
                    color: #ef4444;
                }
                .role-badge {
                    font-size: 0.8rem;
                    text-transform: uppercase;
                    color: var(--primary-light);
                    padding: 0 10px 10px;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                    margin-bottom: 5px;
                }
            `}</style>
        </nav>
    );
}
