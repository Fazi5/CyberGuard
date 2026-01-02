import { useState, useEffect } from 'react';
import { threatsAPI } from '../services/api';

function Threats() {
    const [threats, setThreats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        type: 'malware',
        severity: 'medium',
        source: '',
        description: '',
    });

    useEffect(() => {
        fetchThreats();
    }, []);

    const fetchThreats = async () => {
        try {
            const response = await threatsAPI.getAll();
            setThreats(response.data);
        } catch (error) {
            console.error('Error fetching threats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await threatsAPI.create(formData);
            setShowModal(false);
            setFormData({ name: '', type: 'malware', severity: 'medium', source: '', description: '' });
            fetchThreats();
        } catch (error) {
            console.error('Error creating threat:', error);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await threatsAPI.update(id, { status });
            fetchThreats();
        } catch (error) {
            console.error('Error updating threat:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this threat?')) {
            try {
                await threatsAPI.delete(id);
                fetchThreats();
            } catch (error) {
                console.error('Error deleting threat:', error);
            }
        }
    };

    const getSeverityIcon = (severity) => {
        const icons = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };
        return icons[severity] || '⚪';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
        });
    };

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner"></div></div>;
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Threat Management</h1>
                    <p className="page-subtitle">Monitor and manage security threats</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    ➕ Add Threat
                </button>
            </div>

            {threats.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Threat</th>
                                <th>Type</th>
                                <th>Severity</th>
                                <th>Source</th>
                                <th>Status</th>
                                <th>Detected</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {threats.map((threat) => (
                                <tr key={threat.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <span>{getSeverityIcon(threat.severity)}</span>
                                            <div>
                                                <div style={{ fontWeight: 500 }}>{threat.name}</div>
                                                {threat.description && (
                                                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                                                        {threat.description.substring(0, 50)}...
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ textTransform: 'capitalize' }}>{threat.type}</td>
                                    <td><span className={`badge badge-${threat.severity}`}>{threat.severity}</span></td>
                                    <td>{threat.source}</td>
                                    <td>
                                        <select
                                            className="form-select"
                                            style={{ width: 'auto', padding: '0.5rem' }}
                                            value={threat.status}
                                            onChange={(e) => handleStatusChange(threat.id, e.target.value)}
                                        >
                                            <option value="active">Active</option>
                                            <option value="mitigated">Mitigated</option>
                                            <option value="resolved">Resolved</option>
                                        </select>
                                    </td>
                                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        {formatDate(threat.detectedAt)}
                                    </td>
                                    <td>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(threat.id)}>
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">🛡️</div>
                        <h3>No threats detected</h3>
                        <p>Add a new threat to start monitoring</p>
                    </div>
                </div>
            )}

            {/* Add Threat Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000,
                }}>
                    <div className="card fade-in" style={{ width: '100%', maxWidth: 500 }}>
                        <div className="card-header">
                            <h3 className="card-title">Add New Threat</h3>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Threat Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Type</label>
                                <select
                                    className="form-select"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="malware">Malware</option>
                                    <option value="phishing">Phishing</option>
                                    <option value="ddos">DDoS</option>
                                    <option value="intrusion">Intrusion</option>
                                    <option value="ransomware">Ransomware</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Severity</label>
                                <select
                                    className="form-select"
                                    value={formData.severity}
                                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                >
                                    <option value="critical">Critical</option>
                                    <option value="high">High</option>
                                    <option value="medium">Medium</option>
                                    <option value="low">Low</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Source</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g., 192.168.1.100, external-domain.com"
                                    value={formData.source}
                                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-input"
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                ></textarea>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    Add Threat
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Threats;
