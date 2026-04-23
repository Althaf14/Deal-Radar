import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../context/ConfirmContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import adminService from '../services/adminService';
import {
    Shield, Users, ShoppingBag, Tag, Star, LayoutDashboard,
    AlertTriangle, CheckCircle, XCircle, Trash2, UserCog,
    FileText, RefreshCw, ChevronDown, LogOut
} from 'lucide-react';

// ─── Colour tokens ─────────────────────────────────────────────
const C = {
    bg: '#0f172a',
    sidebar: '#0d1526',
    card: 'rgba(255,255,255,0.04)',
    border: 'rgba(255,255,255,0.08)',
    accent: '#f59e0b',
    accentRed: '#ef4444',
    accentGreen: '#10b981',
    accentBlue: '#6366f1',
    text: '#f1f5f9',
    muted: '#64748b',
};

const pill = (color, label) => (
    <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '4px',
        padding: '3px 10px', borderRadius: '999px', fontSize: '12px',
        fontWeight: '700', background: `${color}22`, color,
        border: `1px solid ${color}44`,
    }}>{label}</span>
);

// ─── StatsCard ─────────────────────────────────────────────────
const StatsCard = ({ title, value, icon, color }) => (
    <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: '16px', padding: '24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
        <div>
            <p style={{ color: C.muted, fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>{title}</p>
            <h3 style={{ fontSize: '2.2rem', fontWeight: '800', margin: 0, color: C.text }}>{value}</h3>
        </div>
        <div style={{
            padding: '14px', borderRadius: '14px',
            background: `${color}22`, border: `1px solid ${color}44`,
        }}>
            {icon}
        </div>
    </div>
);

// ─── Section header ────────────────────────────────────────────
const SectionHeader = ({ title, subtitle, onRefresh }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: C.text, margin: 0 }}>{title}</h2>
            {subtitle && <p style={{ color: C.muted, fontSize: '0.85rem', margin: '4px 0 0' }}>{subtitle}</p>}
        </div>
        {onRefresh && (
            <button onClick={onRefresh} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', background: C.card, border: `1px solid ${C.border}`,
                borderRadius: '10px', color: C.muted, cursor: 'pointer', fontSize: '13px', fontWeight: '600',
            }}>
                <RefreshCw size={14} /> Refresh
            </button>
        )}
    </div>
);

// ─── Table wrapper ─────────────────────────────────────────────
const Table = ({ headers, children }) => (
    <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: '16px', overflowX: 'auto',
    }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                    {headers.map(h => (
                        <th key={h} style={{
                            padding: '14px 18px', textAlign: 'left',
                            color: C.muted, fontSize: '12px', fontWeight: '700',
                            textTransform: 'uppercase', letterSpacing: '0.05em',
                        }}>{h}</th>
                    ))}
                </tr>
            </thead>
            <tbody>{children}</tbody>
        </table>
    </div>
);

const Tr = ({ children }) => (
    <tr style={{ borderBottom: `1px solid ${C.border}` }}>{children}</tr>
);

const Td = ({ children, bold }) => (
    <td style={{ padding: '14px 18px', color: bold ? C.text : '#94a3b8', fontWeight: bold ? '600' : '400', fontSize: '14px' }}>
        {children}
    </td>
);

// ─── Action button ─────────────────────────────────────────────
const ActionBtn = ({ onClick, color, children, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '6px 12px', borderRadius: '8px', border: 'none',
            background: `${color}22`, color, fontWeight: '600',
            cursor: disabled ? 'not-allowed' : 'pointer', fontSize: '13px',
            opacity: disabled ? 0.5 : 1, transition: 'background 0.15s',
        }}
    >
        {children}
    </button>
);

// ─── Format date ───────────────────────────────────────────────
const fmtDate = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

// ─── ACTION LABELS ─────────────────────────────────────────────
const ACTION_COLORS = {
    BLOCK_SHOP: '#ef4444',
    UNBLOCK_SHOP: '#10b981',
    DELETE_REVIEW: '#f59e0b',
    DELETE_USER: '#ef4444',
    CHANGE_USER_ROLE: '#6366f1',
};

// ══════════════════════════════════════════════════════════════════
//   MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════
const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const confirm = useConfirm();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');

    // Data state
    const [stats, setStats] = useState({ totalUsers: 0, totalShops: 0, totalDeals: 0, totalReviews: 0 });
    const [users, setUsers] = useState([]);
    const [shops, setShops] = useState([]);
    const [deals, setDeals] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [auditFilter, setAuditFilter] = useState('');

    const [loading, setLoading] = useState({});
    const [busy, setBusy] = useState(false);

    // ── Data fetchers ──────────────────────────────────────────
    const loadStats = useCallback(async () => {
        const data = await adminService.getSystemStats();
        setStats(data);
    }, []);

    const loadUsers = useCallback(async () => {
        const data = await adminService.getAllUsers();
        setUsers(data);
    }, []);

    const loadShops = useCallback(async () => {
        // Use the configured API client so it targets the correct backend port (5000 not 5001)
        const api = (await import('../services/api')).default;
        const shopRes = await api.get('/shops');
        setShops(Array.isArray(shopRes.data) ? shopRes.data : []);
    }, []);

    const loadDeals = useCallback(async () => {
        const data = await adminService.getAllDeals();
        setDeals(data);
    }, []);

    const loadAuditLogs = useCallback(async () => {
        const data = await adminService.getAuditLogs(1, auditFilter);
        setAuditLogs(data.logs || []);
    }, [auditFilter]);

    // Initial load
    useEffect(() => {
        loadStats();
        loadUsers();
        loadShops();
        loadDeals();
    }, [loadStats, loadUsers, loadShops, loadDeals]);

    useEffect(() => {
        if (activeTab === 'auditlogs') loadAuditLogs();
    }, [activeTab, loadAuditLogs]);

    // ── Actions ────────────────────────────────────────────────
    const handleToggleBlock = async (shopId) => {
        setLoading(l => ({ ...l, [shopId]: true }));
        try {
            const res = await adminService.toggleShopBlock(shopId);
            setShops(prev => prev.map(s => s._id === shopId ? { ...s, isBlocked: !s.isBlocked } : s));
            toast.success(res.message);
            loadStats();
        } catch { toast.error('Failed to update shop status'); }
        setLoading(l => ({ ...l, [shopId]: false }));
    };

    const handleDeleteUser = async (userId, name) => {
        const confirmed = await confirm({
            title: 'Delete User',
            message: `Delete user "${name}"? This cannot be undone.`,
            confirmText: 'Delete User',
            type: 'danger'
        });
        if (!confirmed) return;

        setLoading(l => ({ ...l, [userId]: true }));
        try {
            const res = await adminService.deleteUser(userId);
            setUsers(prev => prev.filter(u => u._id !== userId));
            toast.success(res.message);
            loadStats();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete user');
        }
        setLoading(l => ({ ...l, [userId]: false }));
    };

    const handleRoleChange = async (userId, newRole) => {
        setLoading(l => ({ ...l, [userId + '_role']: true }));
        try {
            const res = await adminService.updateUserRole(userId, newRole);
            setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
            toast.success(res.message);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update role');
        }
        setLoading(l => ({ ...l, [userId + '_role']: false }));
    };

    const handleLogout = () => { logout(); navigate('/admin/login'); };

    // ══════════════════════════════════════════════════════════════
    //   TABS CONTENT
    // ══════════════════════════════════════════════════════════════
    const renderOverview = () => (
        <div>
            <SectionHeader title="System Overview" subtitle="Key metrics across the platform" onRefresh={loadStats} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <StatsCard title="Total Users" value={stats.totalUsers} icon={<Users size={22} color={C.accentBlue} />} color={C.accentBlue} />
                <StatsCard title="Total Shops" value={stats.totalShops} icon={<ShoppingBag size={22} color={C.accentGreen} />} color={C.accentGreen} />
                <StatsCard title="Total Deals" value={stats.totalDeals} icon={<Tag size={22} color={C.accent} />} color={C.accent} />
                <StatsCard title="Total Reviews" value={stats.totalReviews} icon={<Star size={22} color="#a855f7" />} color="#a855f7" />
            </div>

            {/* Quick summary boxes */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '24px' }}>
                <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: C.text, fontSize: '1rem', fontWeight: '700', marginBottom: '12px' }}>Blocked Shops</h3>
                    <p style={{ color: C.accentRed, fontSize: '2rem', fontWeight: '800', margin: 0 }}>
                        {shops.filter(s => s.isBlocked).length}
                    </p>
                    <p style={{ color: C.muted, fontSize: '13px', marginTop: '4px' }}>out of {shops.length} shops</p>
                </div>
                <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: C.text, fontSize: '1rem', fontWeight: '700', marginBottom: '12px' }}>Admin Actions Logged</h3>
                    <p style={{ color: C.accent, fontSize: '2rem', fontWeight: '800', margin: 0 }}>
                        {auditLogs.length > 0 ? `${auditLogs.length}+` : '—'}
                    </p>
                    <p style={{ color: C.muted, fontSize: '13px', marginTop: '4px' }}>see Audit Logs tab for full history</p>
                </div>
            </div>
        </div>
    );

    const renderUsers = () => (
        <div>
            <SectionHeader title="User Management" subtitle={`${users.length} registered users`} onRefresh={loadUsers} />
            <Table headers={['Name', 'Email', 'Role', 'Joined', 'Actions']}>
                {users.map(u => (
                    <Tr key={u._id}>
                        <Td bold>{u.name}</Td>
                        <Td>{u.email}</Td>
                        <Td>
                            {u.role === 'admin'
                                ? pill(C.accent, '👑 Admin')
                                : u.role === 'shop'
                                    ? pill(C.accentGreen, '🏪 Shop')
                                    : pill(C.accentBlue, '👤 Customer')
                            }
                        </Td>
                        <Td>{fmtDate(u.createdAt)}</Td>
                        <Td>
                            {u.role !== 'admin' && (
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    {/* Role Toggle */}
                                    <div style={{ position: 'relative' }}>
                                        <select
                                            value={u.role}
                                            disabled={loading[u._id + '_role']}
                                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                            style={{
                                                padding: '6px 28px 6px 10px', borderRadius: '8px',
                                                background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                                                color: C.accentBlue, fontWeight: '600', fontSize: '13px',
                                                cursor: 'pointer', appearance: 'none',
                                            }}
                                        >
                                            <option value="customer">Customer</option>
                                            <option value="shop">Shop Owner</option>
                                        </select>
                                        <ChevronDown size={12} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', color: C.accentBlue, pointerEvents: 'none' }} />
                                    </div>
                                    {/* Delete */}
                                    <ActionBtn
                                        color={C.accentRed}
                                        onClick={() => handleDeleteUser(u._id, u.name)}
                                        disabled={loading[u._id]}
                                    >
                                        <Trash2 size={13} /> Delete
                                    </ActionBtn>
                                </div>
                            )}
                        </Td>
                    </Tr>
                ))}
            </Table>
        </div>
    );

    const renderShops = () => (
        <div>
            <SectionHeader title="Shop Moderation" subtitle={`${shops.length} shops · ${shops.filter(s => s.isBlocked).length} blocked`} onRefresh={loadShops} />
            <Table headers={['Shop Name', 'Category', 'Owner', 'Status', 'Action']}>
                {shops.map(shop => (
                    <Tr key={shop._id}>
                        <Td bold>{shop.name}</Td>
                        <Td>{shop.category}</Td>
                        <Td>{shop.owner?.name || shop.ownerId || '—'}</Td>
                        <Td>
                            {shop.isBlocked
                                ? pill(C.accentRed, '🚫 Blocked')
                                : pill(C.accentGreen, '✅ Active')
                            }
                        </Td>
                        <Td>
                            <ActionBtn
                                color={shop.isBlocked ? C.accentGreen : C.accentRed}
                                onClick={() => handleToggleBlock(shop._id)}
                                disabled={loading[shop._id]}
                            >
                                {shop.isBlocked
                                    ? <><CheckCircle size={13} /> Unblock</>
                                    : <><XCircle size={13} /> Block</>
                                }
                            </ActionBtn>
                        </Td>
                    </Tr>
                ))}
            </Table>
        </div>
    );

    const renderDeals = () => (
        <div>
            <SectionHeader title="All Deals" subtitle={`${deals.length} deals across all shops`} onRefresh={loadDeals} />
            <Table headers={['Title', 'Shop', 'Category', 'Discount', 'Expiry', 'Status']}>
                {deals.map(d => (
                    <Tr key={d._id}>
                        <Td bold>{d.title}</Td>
                        <Td>{d.shopId?.name || '—'}</Td>
                        <Td>{d.shopId?.category || '—'}</Td>
                        <Td><span style={{ color: C.accentGreen, fontWeight: '700' }}>{d.discountPercentage}% OFF</span></Td>
                        <Td>{d.endDate ? fmtDate(d.endDate) : '—'}</Td>
                        <Td>
                            {d.isActive
                                ? pill(C.accentGreen, 'Active')
                                : pill(C.muted, 'Expired')
                            }
                        </Td>
                    </Tr>
                ))}
            </Table>
        </div>
    );

    const renderAuditLogs = () => (
        <div>
            <SectionHeader title="Audit Logs" subtitle="Live record of all admin actions" onRefresh={loadAuditLogs} />

            {/* Filter */}
            <div style={{ marginBottom: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {['', 'BLOCK_SHOP', 'UNBLOCK_SHOP', 'DELETE_REVIEW', 'DELETE_USER', 'CHANGE_USER_ROLE'].map(f => (
                    <button key={f} onClick={() => setAuditFilter(f)} style={{
                        padding: '6px 14px', borderRadius: '999px', border: '1px solid',
                        borderColor: auditFilter === f ? C.accent : C.border,
                        background: auditFilter === f ? `${C.accent}22` : 'transparent',
                        color: auditFilter === f ? C.accent : C.muted,
                        fontWeight: '600', fontSize: '12px', cursor: 'pointer',
                    }}>
                        {f || 'All Actions'}
                    </button>
                ))}
            </div>

            <Table headers={['Timestamp', 'Admin', 'Action', 'Target', 'Details']}>
                {auditLogs.length === 0
                    ? <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: C.muted }}>No audit logs yet. Actions you take will appear here.</td></tr>
                    : auditLogs.map(log => (
                        <Tr key={log._id}>
                            <Td>{fmtDate(log.createdAt)}</Td>
                            <Td bold>{log.adminName}</Td>
                            <Td>
                                <span style={{
                                    padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: '700',
                                    background: `${ACTION_COLORS[log.action] || C.muted}22`,
                                    color: ACTION_COLORS[log.action] || C.muted,
                                    border: `1px solid ${ACTION_COLORS[log.action] || C.muted}44`,
                                }}>
                                    {log.action}
                                </span>
                            </Td>
                            <Td>{log.targetType}</Td>
                            <Td>{log.details}</Td>
                        </Tr>
                    ))
                }
            </Table>
        </div>
    );

    // ─── Sidebar nav items ──────────────────────────────────────
    const navItems = [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
        { id: 'users', label: 'Users', icon: <Users size={18} /> },
        { id: 'shops', label: 'Shops', icon: <ShoppingBag size={18} /> },
        { id: 'deals', label: 'Deals', icon: <Tag size={18} /> },
        { id: 'auditlogs', label: 'Audit Logs', icon: <FileText size={18} /> },
    ];

    // ══════════════════════════════════════════════════════════════
    //   RENDER
    // ══════════════════════════════════════════════════════════════
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: C.bg, fontFamily: 'Inter, system-ui, sans-serif' }}>

            {/* ── Sidebar ─────────────────────────────────────── */}
            <aside style={{
                width: '240px', minHeight: '100vh',
                background: C.sidebar, borderRight: `1px solid ${C.border}`,
                display: 'flex', flexDirection: 'column',
                position: 'fixed', top: 0, left: 0, zIndex: 100,
            }}>
                {/* Logo */}
                <div style={{ padding: '24px 20px', borderBottom: `1px solid ${C.border}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                            padding: '8px', borderRadius: '10px',
                        }}>
                            <Shield size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ color: C.text, fontWeight: '800', fontSize: '15px', margin: 0 }}>DealRadar</p>
                            <p style={{ color: C.accent, fontWeight: '600', fontSize: '11px', margin: 0 }}>Admin Panel</p>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, padding: '16px 12px' }}>
                    {navItems.map(item => {
                        const active = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                style={{
                                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                                    padding: '11px 14px', borderRadius: '10px', border: 'none',
                                    background: active ? `${C.accent}18` : 'transparent',
                                    color: active ? C.accent : C.muted,
                                    fontWeight: active ? '700' : '500', fontSize: '14px',
                                    cursor: 'pointer', marginBottom: '4px',
                                    borderLeft: active ? `3px solid ${C.accent}` : '3px solid transparent',
                                    textAlign: 'left', transition: 'all 0.15s',
                                }}
                            >
                                {item.icon} {item.label}
                            </button>
                        );
                    })}
                </nav>

                {/* Admin Info + Logout */}
                <div style={{ padding: '16px 20px', borderTop: `1px solid ${C.border}` }}>
                    <p style={{ color: C.muted, fontSize: '11px', fontWeight: '600', margin: '0 0 4px', textTransform: 'uppercase' }}>Signed in as</p>
                    <p style={{ color: C.text, fontWeight: '700', fontSize: '14px', margin: '0 0 12px' }}>{user?.name || 'Admin'}</p>
                    <button onClick={handleLogout} style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '9px 12px', borderRadius: '10px', border: `1px solid ${C.border}`,
                        background: 'transparent', color: C.accentRed,
                        fontWeight: '600', fontSize: '13px', cursor: 'pointer',
                    }}>
                        <LogOut size={14} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* ── Main content ─────────────────────────────────── */}
            <main style={{ marginLeft: '240px', flex: 1, padding: '32px', maxWidth: 'calc(100vw - 240px)' }}>
                {/* Page header */}
                <div style={{ marginBottom: '28px', paddingBottom: '20px', borderBottom: `1px solid ${C.border}` }}>
                    <h1 style={{ color: C.text, fontSize: '1.6rem', fontWeight: '800', margin: 0 }}>
                        {navItems.find(n => n.id === activeTab)?.label}
                    </h1>
                    <p style={{ color: C.muted, fontSize: '0.85rem', margin: '4px 0 0' }}>
                        DealRadar Administration Console
                    </p>
                </div>

                {/* Tab content */}
                {activeTab === 'overview' && renderOverview()}
                {activeTab === 'users' && renderUsers()}
                {activeTab === 'shops' && renderShops()}
                {activeTab === 'deals' && renderDeals()}
                {activeTab === 'auditlogs' && renderAuditLogs()}
            </main>
        </div>
    );
};

export default AdminDashboard;
