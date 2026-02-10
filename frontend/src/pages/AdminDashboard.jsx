import React, { useState, useEffect } from 'react';
import adminService from '../services/adminService';
import shopService from '../services/shopService';
import { Shield, Users, ShoppingBag, Tag, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalUsers: 0, totalShops: 0, totalDeals: 0 });
    const [shops, setShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const statsData = await adminService.getSystemStats();
                setStats(statsData);

                // Fetch shops for moderation list
                // Re-using shopService to get list. In a real real app, admin might need a special 
                // "getAllShopsIncludingBlocked" endpoint, but let's assume getShops returns all for now
                // or we add filtering for admin in backend. 
                // *Self-correction*: shopController.getShops currently returns ALL shops anyway.
                const shopsData = await shopService.getShops();
                setShops(shopsData);
            } catch (err) {
                setError('Failed to load admin data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleToggleBlock = async (shopId) => {
        try {
            const result = await adminService.toggleShopBlock(shopId);
            // Update local state
            setShops(shops.map(shop =>
                shop._id === shopId ? { ...shop, isBlocked: !shop.isBlocked } : shop
            ));
            alert(result.message);
        } catch (err) {
            alert('Error updating shop status');
        }
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading Admin Panel...</div>;
    if (error) return <div style={{ padding: '40px', color: 'red' }}>{error}</div>;

    return (
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
                <div style={{ background: '#f59e0b', padding: '12px', borderRadius: '12px' }}>
                    <Shield size={32} color="white" />
                </div>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', margin: 0 }}>Admin Dashboard</h1>
                    <p style={{ color: '#94a3b8' }}>System Governance & Moderation</p>
                </div>
            </div>

            {/* Stats Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <StatsCard title="Total Users" value={stats.totalUsers} icon={<Users size={24} color="#6366f1" />} />
                <StatsCard title="Total Shops" value={stats.totalShops} icon={<ShoppingBag size={24} color="#10b981" />} />
                <StatsCard title="Total Deals" value={stats.totalDeals} icon={<Tag size={24} color="#f43f5e" />} />
            </div>

            {/* Shop Moderation */}
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '20px' }}>Shop Moderation</h2>
            <div className="glass" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '16px' }}>Shop Name</th>
                            <th style={{ padding: '16px' }}>Category</th>
                            <th style={{ padding: '16px' }}>Status</th>
                            <th style={{ padding: '16px' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shops.map(shop => (
                            <tr key={shop._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '16px', fontWeight: '600' }}>{shop.name}</td>
                                <td style={{ padding: '16px' }}>{shop.category}</td>
                                <td style={{ padding: '16px' }}>
                                    {shop.isBlocked ? (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontWeight: '700', fontSize: '13px' }}>
                                            <AlertTriangle size={14} /> BLOCKED
                                        </span>
                                    ) : (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: '700', fontSize: '13px' }}>
                                            <CheckCircle size={14} /> ACTIVE
                                        </span>
                                    )}
                                </td>
                                <td style={{ padding: '16px' }}>
                                    <button
                                        onClick={() => handleToggleBlock(shop._id)}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            background: shop.isBlocked ? '#10b981' : '#ef4444',
                                            color: 'white',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        {shop.isBlocked ? <><CheckCircle size={14} /> Unblock</> : <><XCircle size={14} /> Block</>}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const StatsCard = ({ title, value, icon }) => (
    <div className="glass" style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: '600', marginBottom: '4px' }}>{title}</p>
            <h3 style={{ fontSize: '2rem', fontWeight: '800', margin: 0 }}>{value}</h3>
        </div>
        <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.5)', borderRadius: '12px' }}>
            {icon}
        </div>
    </div>
);

export default AdminDashboard;
