'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaStore, FaTags, FaChartLine, FaCog } from 'react-icons/fa';

export default function ShopLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const links = [
        { href: '/dashboard/shop', label: 'My Shop', icon: <FaStore /> },
        { href: '/dashboard/shop/deals', label: 'Deals & Offers', icon: <FaTags /> },
    ];

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h3>Shop Manager</h3>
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
            color: var(--primary-light);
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
            background: var(--primary-color);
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
