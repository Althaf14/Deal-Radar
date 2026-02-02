'use client';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-container">
      <div className="auth-card">
        {children}
      </div>
      <style jsx global>{`
        .auth-container {
          min-height: calc(100vh - var(--header-height));
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: radial-gradient(circle at top right, rgba(109, 40, 217, 0.1), transparent 40%);
        }
        .auth-card {
          width: 100%;
          max-width: 450px;
          background: var(--bg-card);
          padding: 40px;
          border-radius: var(--radius);
          border: 1px solid rgba(255,255,255,0.05);
          box-shadow: 0 20px 50px rgba(0,0,0,0.3);
        }
        .auth-header {
          text-align: center;
          margin-bottom: 30px;
        }
        .auth-header h1 {
          margin-bottom: 10px;
          font-size: 2rem;
        }
        .auth-header p {
          color: var(--text-secondary);
        }
        .form-group {
          margin-bottom: 20px;
        }
        .form-group label {
            display: block;
            margin-bottom: 8px;
            color: var(--text-secondary);
            font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
}
