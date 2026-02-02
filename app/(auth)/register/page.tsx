'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            const data = await res.json();

            if (res.ok) {
                // Auto-login or redirect to login? Let's redirect to login for simplicity
                router.push('/login?registered=true');
            } else {
                setError(data.message || 'Registration failed');
            }
        } catch (err) {
            setError('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="auth-header">
                <h1>Create Account</h1>
                <p>Join DealRadar today</p>
            </div>

            {error && <div className="error-alert">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        type="text"
                        className="input"
                        placeholder="John Doe"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Email Address</label>
                    <input
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        className="input"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                        minLength={6}
                    />
                </div>

                <div className="form-group">
                    <label>I want to...</label>
                    <div className="role-selector">
                        <button
                            type="button"
                            className={`role-btn ${form.role === 'customer' ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, role: 'customer' })}
                        >
                            Find Deals
                        </button>
                        <button
                            type="button"
                            className={`role-btn ${form.role === 'shop_owner' ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, role: 'shop_owner' })}
                        >
                            Sell / List Shop
                        </button>
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                    {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
            </form>

            <div className="auth-footer">
                <p>Already have an account? <Link href="/login">Login</Link></p>
            </div>

            <style jsx>{`
        .error-alert {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          padding: 10px;
          border-radius: var(--radius);
          margin-bottom: 20px;
          text-align: center;
          font-size: 0.9rem;
        }
        .role-selector {
            display: flex;
            gap: 10px;
        }
        .role-btn {
            flex: 1;
            padding: 10px;
            border-radius: var(--radius);
            background: var(--bg-input);
            color: var(--text-secondary);
            border: 1px solid transparent;
            font-weight: 500;
        }
        .role-btn.active {
            background: var(--primary-color);
            color: white;
            border-color: var(--primary-light);
        }
        .auth-footer {
          margin-top: 20px;
          text-align: center;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }
        .auth-footer a {
          color: var(--primary-light);
          font-weight: 600;
        }
        .auth-footer a:hover {
          text-decoration: underline;
        }
      `}</style>
        </>
    );
}
