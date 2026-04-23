import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Store, PlusCircle, Tag, TrendingUp, Users, Star, ArrowRight, Download } from 'lucide-react';
import { toast } from 'sonner';

/**
 * ACADEMIC NOTE: Dashboard Design
 * The Dashboard follows the principle of 'Information Hierarchy'—putting the most critical 
 * actions (Create Shop/Deal) and status indicators at the top.
 */

const ShopDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAllDeals, setShowAllDeals] = useState(false);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Parallel fetching for performance
                const [dashboardRes, analyticsRes] = await Promise.all([
                    api.get('/shops/dashboard'),
                    api.get('/deals/analytics')
                ]);

                setStats({
                    ...dashboardRes.data,
                    topDeals: analyticsRes.data
                });
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        if (user?.role === 'shop') {
            fetchDashboardData();
        }
    }, [user, user?.role]);

    const handleExport = async () => {
        try {
            toast.loading('Preparing your analytics report...', { id: 'export-toast' });
            const response = await api.get('/shops/export', {
                responseType: 'blob'
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `DealRadar_Analytics_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Analytics report downloaded successfully!', { id: 'export-toast' });
        } catch (err) {
            console.error("Export error:", err);
            toast.error('Failed to download analytics report', { id: 'export-toast' });
        }
    };

    const activeShops = stats?.totalShops || 0;
    const activeDeals = stats?.totalActiveDeals || 0;
    const expiredDeals = stats?.totalExpiredDeals || 0;
    const totalViews = stats?.totalViews || 0;
    const shops = stats?.shops || [];

    const dashboardStats = [
        { label: 'Total Shops', value: activeShops, icon: Store, color: '#6366f1' },
        { label: 'Active Deals', value: activeDeals, icon: Tag, color: '#a855f7' },
        { label: 'Expired Deals', value: expiredDeals, icon: TrendingUp, color: '#eab308' },
        { label: 'Total Views', value: totalViews, icon: Users, color: '#22d3ee' },
    ];

    if (loading) return <div style={{ padding: '100px', textAlign: 'center', color: '#94a3b8' }}>Loading Dashboard...</div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px' }}>
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '8px' }}>Business Console</h1>
                    <p style={{ color: '#94a3b8' }}>Manage your storefronts and promotional campaigns.</p>
                </div>
                <button 
                    onClick={handleExport}
                    className="glass"
                    style={{ 
                        padding: '12px 20px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '10px', 
                        color: '#6366f1', 
                        fontWeight: '700', 
                        fontSize: '14px',
                        cursor: 'pointer',
                        border: '1px solid rgba(99, 102, 241, 0.3)',
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                    <Download size={18} /> Export Analytics
                </button>
            </div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                {dashboardStats.map((stat, i) => (
                    <div key={i} className="glass" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ background: `${stat.color}15`, width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <stat.icon size={20} color={stat.color} />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <p style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '22px', fontWeight: '800', margin: 0, lineHeight: 1 }}>{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Actions & Shops */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px', alignItems: 'start' }}>
                <section>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Your Storefronts</h2>
                        <Link to="/create-shop" style={{ color: '#22d3ee', textDecoration: 'none', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <PlusCircle size={16} /> New Shop
                        </Link>
                    </div>

                    {shops.length === 0 ? (
                        <div className="glass" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                            <Store size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                            <p>You haven't registered any shops yet.</p>
                            <Link to="/create-shop" style={{ display: 'inline-block', marginTop: '20px', padding: '10px 20px', background: '#6366f1', color: 'white', textDecoration: 'none', borderRadius: '10px' }}>Register Your First Shop</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '16px' }}>
                            {shops.map(shop => (
                                <div key={shop._id} className="glass" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h4 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{shop.name}</h4>
                                        <p style={{ fontSize: '13px', color: '#94a3b8' }}>{shop.category} • {shop.dealsCount || 0} active deals</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <Link to={`/create-deal/${shop._id}`} className="glass" style={{ padding: '8px 12px', color: '#a855f7', textDecoration: 'none', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Tag size={14} /> Add Deal
                                        </Link>
                                        <Link to={`/shops/${shop._id}`} style={{ padding: '8px', color: '#94a3b8' }}>
                                            <ArrowRight size={20} />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '20px' }}>Performance</h2>
                    <div className="glass" style={{ padding: '30px', textAlign: 'center' }}>
                        <TrendingUp size={48} color="#22d3ee" style={{ marginBottom: '20px' }} />
                        {totalViews > 0 ? (
                            <>
                                <h4 style={{ marginBottom: '10px', fontSize: '1.2rem' }}>Activity Detected</h4>
                                <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '15px' }}>Your deals have received a total of <strong style={{ color: '#22d3ee' }}>{totalViews}</strong> views.</p>
                                <div style={{ background: 'rgba(34, 211, 238, 0.1)', padding: '10px', borderRadius: '8px', color: '#22d3ee', fontSize: '13px', fontWeight: '600' }}>
                                    Performance is growing!
                                </div>
                            </>
                        ) : shops.length > 0 ? (
                            <>
                                <h4 style={{ marginBottom: '10px' }}>Analyzing Shop Activity</h4>
                                <p style={{ color: '#94a3b8', fontSize: '14px' }}>Your shops are live. Interactions will be reflected here after user engagement.</p>
                            </>
                        ) : (
                            <>
                                <h4 style={{ marginBottom: '10px' }}>No Data Available</h4>
                                <p style={{ color: '#94a3b8', fontSize: '14px' }}>Register a shop to start tracking your performance in the localized radar.</p>
                            </>
                        )}
                    </div>
                </section>
            </div>

            {/* Top Performing Deals - Full Width */}
            <section style={{ marginTop: '40px' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '20px' }}>Top Performing Deals</h2>
                <div className="glass" style={{ padding: '24px' }}>
                    {stats?.topDeals?.length > 0 ? (
                        <>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {stats.topDeals.slice(0, showAllDeals ? undefined : 3).map((deal, i) => {
                                    // Simple normalization for bar width
                                    const maxViews = Math.max(...stats.topDeals.map(d => d.views || 0), 1);
                                    const percentage = ((deal.views || 0) / maxViews) * 100;

                                    return (
                                        <div key={i}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                                                <span style={{ fontWeight: '600' }}>{deal.title}</span>
                                                <span style={{ color: '#6366f1', fontWeight: '700' }}>{deal.views || 0} views</span>
                                            </div>
                                            <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{ width: `${percentage}%`, height: '100%', background: '#6366f1', borderRadius: '4px' }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            
                            {stats.topDeals.length > 3 && (
                                <button 
                                    onClick={() => setShowAllDeals(!showAllDeals)}
                                    style={{
                                        width: '100%',
                                        marginTop: '20px',
                                        padding: '10px',
                                        background: 'rgba(99, 102, 241, 0.1)',
                                        border: '1px solid rgba(99, 102, 241, 0.2)',
                                        borderRadius: '8px',
                                        color: '#818cf8',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)'}
                                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)'}
                                >
                                    {showAllDeals ? 'Show Less' : `View All ${stats.topDeals.length} Deals`}
                                </button>
                            )}
                        </>
                    ) : (
                        <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center' }}>No deal activity to show yet.</p>
                    )}
                </div>
            </section>
        </div>
    );
};

export default ShopDashboard;
