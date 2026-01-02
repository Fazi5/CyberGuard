import { useState, useEffect } from 'react';
import { threatsAPI, incidentsAPI, scansAPI } from '../services/api';

function Dashboard() {
    const [stats, setStats] = useState({
        threats: { total: 0, critical: 0, high: 0, active: 0 },
        incidents: { total: 0, open: 0 },
        scans: 0,
    });
    const [recentThreats, setRecentThreats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [threatStats, incidentStats, threats, scans] = await Promise.all([
                threatsAPI.getStats(),
                incidentsAPI.getStats(),
                threatsAPI.getAll(),
                scansAPI.getAll(),
            ]);

            setStats({
                threats: threatStats.data,
                incidents: incidentStats.data,
                scans: scans.data.length,
            });
            setRecentThreats(threats.data.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityIcon = (severity) => {
        const icons = {
            critical: '🔴',
            high: '🟠',
            medium: '🟡',
            low: '🟢',
        };
        return icons[severity] || '⚪';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Security Dashboard</h1>
                    <p className="page-subtitle">Real-time threat monitoring and security overview</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card critical">
                    <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.15)' }}>⚠️</div>
                    <div className="stat-value">{stats.threats.total}</div>
                    <div className="stat-label">Total Threats</div>
                </div>

                <div className="stat-card high">
                    <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.15)' }}>🔥</div>
                    <div className="stat-value">{stats.threats.critical + stats.threats.high}</div>
                    <div className="stat-label">Critical & High Severity</div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🚨</div>
                    <div className="stat-value">{stats.incidents.open}</div>
                    <div className="stat-label">Open Incidents</div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(0, 212, 255, 0.15)' }}>🔍</div>
                    <div className="stat-value">{stats.scans}</div>
                    <div className="stat-label">Security Scans</div>
                </div>
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid">
                {/* Threat Breakdown */}
                <div className="card grid-col-4">
                    <div className="card-header">
                        <h3 className="card-title">Threat Severity</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-critical">Critical</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.critical}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-high">High</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.high}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-medium">Medium</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.medium}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-low">Low</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.low}</span>
                        </div>
                    </div>
                </div>

                {/* Threat Status */}
                <div className="card grid-col-4">
                    <div className="card-header">
                        <h3 className="card-title">Threat Status</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-active">Active</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.active}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-mitigated">Mitigated</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.mitigated}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="badge badge-resolved">Resolved</span>
                            <span style={{ fontWeight: 600 }}>{stats.threats.resolved}</span>
                        </div>
                    </div>
                </div>

                {/* Incident Status */}
                <div className="card grid-col-4">
                    <div className="card-header">
                        <h3 className="card-title">Incidents</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Total</span>
                            <span style={{ fontWeight: 600 }}>{stats.incidents.total}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Open</span>
                            <span style={{ fontWeight: 600, color: 'var(--accent-red)' }}>{stats.incidents.open}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Investigating</span>
                            <span style={{ fontWeight: 600, color: 'var(--accent-orange)' }}>{stats.incidents.investigating}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Resolved</span>
                            <span style={{ fontWeight: 600, color: 'var(--accent-green)' }}>{stats.incidents.resolved}</span>
                        </div>
                    </div>
                </div>

                {/* Recent Threats */}
                <div className="card grid-col-12">
                    <div className="card-header">
                        <h3 className="card-title">Recent Threats</h3>
                    </div>
                    {recentThreats.length > 0 ? (
                        <div className="threat-list">
                            {recentThreats.map((threat) => (
                                <div key={threat.id} className="threat-item">
                                    <div className="threat-info">
                                        <div className={`threat-icon ${threat.severity}`}>
                                            {getSeverityIcon(threat.severity)}
                                        </div>
                                        <div className="threat-details">
                                            <h4>{threat.name}</h4>
                                            <div className="threat-meta">
                                                {threat.type} • {threat.source} • {formatDate(threat.detectedAt)}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <span className={`badge badge-${threat.severity}`}>{threat.severity}</span>
                                        <span className={`badge badge-${threat.status}`}>{threat.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">🛡️</div>
                            <h3>No threats detected</h3>
                            <p>Your systems are secure</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
