'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaUser, FaHeart, FaStar, FaMagic } from 'react-icons/fa';

export default function CustomerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const links = [
        { href: '/dashboard/customer', label: 'For You', icon: <FaMagic /> },
        { href: '/dashboard/customer/wishlist', label: 'My Wishlist', icon: <FaHeart /> },
        { href: '/dashboard/customer/reviews', label: 'My Reviews', icon: <FaStar /> },
        { href: '/dashboard/customer/profile', label: 'My Profile', icon: <FaUser /> },
    ];

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h3>My Radar</h3>
                </div>
                <nav className="sidebar-nav">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`nav-item ${pathname === link.href ? 'active' : ''}`}
                        >
                            {link.icon}
                            <span>{link.label}</span>
                        </Link>
                    ))}
                </nav>
            </aside>

            <main className="dashboard-content">
                {children}
            </main>

            <style jsx>{`
        .dashboard-container {
            display: flex;
            min-height: calc(100vh - var(--header-height));
        }
        .sidebar {
            width: 250px;
            background: var(--bg-card);
            border-right: 1px solid rgba(255,255,255,0.05);
            padding: 20px;
        }
        .sidebar-header {
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid rgba(255,255,255,0.05);
            color: var(--accent-color);
            font-weight: bold;
        }
        .sidebar-nav {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .nav-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
            border-radius: var(--radius);
            color: var(--text-secondary);
            transition: all 0.2s;
        }
        .nav-item:hover, .nav-item.active {
            background: linear-gradient(90deg, var(--accent-color), rgba(217, 70, 239, 0.5));
            color: white;
        }
        .dashboard-content {
            flex: 1;
            padding: 40px;
            background: var(--bg-dark);
        }
      `}</style>
        </div>
    );
}
