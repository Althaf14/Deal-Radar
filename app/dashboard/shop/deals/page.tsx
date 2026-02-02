'use client';

import { useState, useEffect } from 'react';
import { FaPlus, FaTag, FaCalendarAlt } from 'react-icons/fa';

export default function ShopDealsPage() {
    const [deals, setDeals] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        title: '',
        description: '',
        originalPrice: '',
        discountedPrice: '',
        discountPercentage: '0',
        startDate: '',
        endDate: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchDeals();
    }, []);

    const fetchDeals = async () => {
        const res = await fetch('/api/deals');
        const data = await res.json();
        setDeals(data.deals || []);
    };

    const calculateDiscount = (orig: string, disc: string) => {
        if (!orig || !disc) return;
        const o = parseFloat(orig);
        const d = parseFloat(disc);
        if (o > 0) {
            const pct = Math.round(((o - d) / o) * 100);
            setForm(prev => ({ ...prev, discountPercentage: pct.toString() }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/deals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    originalPrice: parseFloat(form.originalPrice),
                    discountedPrice: parseFloat(form.discountedPrice),
                    discountPercentage: parseFloat(form.discountPercentage)
                })
            });

            if (res.ok) {
                setShowForm(false);
                setForm({
                    title: '',
                    description: '',
                    originalPrice: '',
                    discountedPrice: '',
                    discountPercentage: '0',
                    startDate: '',
                    endDate: ''
                });
                fetchDeals();
            } else {
                alert('Failed to create deal');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="deals-page">
            <div className="page-header">
                <div>
                    <h1>Manage Offers</h1>
                    <p>Create and track your active promotions.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    <FaPlus /> New Deal
                </button>
            </div>

            {showForm && (
                <div className="deal-form card">
                    <h3>Create New Deal</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Deal Title</label>
                            <input
                                className="input"
                                placeholder="e.g. 50% Off Summer Sales"
                                value={form.title}
                                onChange={e => setForm({ ...form, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                className="input"
                                placeholder="Details regarding the offer..."
                                value={form.description}
                                onChange={e => setForm({ ...form, description: e.target.value })}
                            />
                        </div>
                        <div className="price-row">
                            <div className="form-group">
                                <label>Original Price</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={form.originalPrice}
                                    onChange={e => {
                                        setForm({ ...form, originalPrice: e.target.value });
                                        calculateDiscount(e.target.value, form.discountedPrice);
                                    }}
                                />
                            </div>
                            <div className="form-group">
                                <label>Discounted Price</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={form.discountedPrice}
                                    onChange={e => {
                                        setForm({ ...form, discountedPrice: e.target.value });
                                        calculateDiscount(form.originalPrice, e.target.value);
                                    }}
                                />
                            </div>
                            <div className="form-group">
                                <label>Discount %</label>
                                <input
                                    type="number"
                                    className="input"
                                    value={form.discountPercentage}
                                    readOnly
                                />
                            </div>
                        </div>
                        <div className="date-row">
                            <div className="form-group">
                                <label>Start Date</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={form.startDate}
                                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>End Date</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={form.endDate}
                                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Publish Deal'}
                        </button>
                    </form>
                </div>
            )}

            <div className="deals-list">
                {deals.length === 0 ? (
                    <div className="empty-state">No active deals found. Create one above!</div>
                ) : (
                    deals.map(deal => (
                        <div key={deal._id} className="deal-card card">
                            <div className="deal-header">
                                <h4>{deal.title}</h4>
                                <span className="discount-badge">-{deal.discountPercentage}%</span>
                            </div>
                            <p className="deal-desc">{deal.description}</p>
                            <div className="deal-dates">
                                <FaCalendarAlt />
                                {new Date(deal.startDate).toLocaleDateString()} - {new Date(deal.endDate).toLocaleDateString()}
                            </div>
                            <div className="deal-status">
                                {new Date(deal.endDate) < new Date() ? <span className="status expired">Expired</span> : <span className="status active">Active</span>}
                            </div>
                        </div>
                    ))
                )}
            </div>

            <style jsx>{`
                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                }
                .deals-page h1 { font-size: 1.8rem; margin-bottom: 5px; }
                .deals-page p { color: var(--text-secondary); }
                
                .deal-form {
                    margin-bottom: 40px;
                    border-left: 4px solid var(--primary-light);
                }
                .deal-form h3 { margin-bottom: 20px; }
                
                .price-row, .date-row {
                    display: flex;
                    gap: 20px;
                }
                .price-row > div, .date-row > div { flex: 1; }
                
                .deals-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                    gap: 20px;
                }
                
                .deal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 15px;
                }
                .discount-badge {
                    background: var(--accent-color);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 0.9rem;
                }
                .deal-desc {
                    color: var(--text-secondary);
                    margin-bottom: 15px;
                    font-size: 0.95rem;
                }
                .deal-dates {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 0.85rem;
                    color: var(--text-secondary);
                    margin-bottom: 10px;
                }
                .status {
                    display: inline-block;
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 0.8rem;
                    font-weight: 600;
                    text-transform: uppercase;
                }
                .status.active {
                    background: rgba(16, 185, 129, 0.2);
                    color: #10b981;
                }
                .status.expired {
                    background: rgba(239, 68, 68, 0.2);
                    color: #ef4444;
                }
                .empty-state {
                    grid-column: 1 / -1;
                    text-align: center;
                    padding: 50px;
                    color: var(--text-secondary);
                    background: var(--bg-card);
                    border-radius: var(--radius);
                }
            `}</style>
        </div>
    );
}
