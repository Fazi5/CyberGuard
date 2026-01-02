import { NavLink } from 'react-router-dom';

function Layout({ children, user, onLogout }) {
    const navItems = [
        { path: '/', label: 'Dashboard', icon: '📊' },
        { path: '/threats', label: 'Threats', icon: '⚠️' },
        { path: '/incidents', label: 'Incidents', icon: '🚨' },
        { path: '/scans', label: 'Scans', icon: '🔍' },
    ];

    return (
        <div className="app-container">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="logo-icon">🛡️</div>
                    <h1>CyberGuard</h1>
                </div>

                <nav>
                    <ul className="nav-links">
                        {navItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) => isActive ? 'active' : ''}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="sidebar-footer">
                    <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                            {user?.username || 'User'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                            {user?.role || 'Analyst'}
                        </div>
                    </div>
                    <button className="logout-btn" onClick={onLogout}>
                        <span>🚪</span>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="main-content fade-in">
                {children}
            </main>
        </div>
    );
}

export default Layout;
