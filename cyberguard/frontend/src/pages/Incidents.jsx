import { useState, useEffect } from 'react';
import { incidentsAPI } from '../services/api';

function Incidents() {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'unauthorized_access',
        severity: 'medium',
        reportedBy: '',
    });

    useEffect(() => {
        fetchIncidents();
    }, []);

    const fetchIncidents = async () => {
        try {
            const response = await incidentsAPI.getAll();
            setIncidents(response.data);
        } catch (error) {
            console.error('Error fetching incidents:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await incidentsAPI.create(formData);
            setShowModal(false);
            setFormData({ title: '', description: '', category: 'unauthorized_access', severity: 'medium', reportedBy: '' });
            fetchIncidents();
        } catch (error) {
            console.error('Error creating incident:', error);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await incidentsAPI.update(id, { status });
            fetchIncidents();
        } catch (error) {
            console.error('Error updating incident:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this incident?')) {
            try {
                await incidentsAPI.delete(id);
                fetchIncidents();
            } catch (error) {
                console.error('Error deleting incident:', error);
            }
        }
    };

    const getCategoryLabel = (category) => {
        const labels = {
            data_breach: 'Data Breach',
            unauthorized_access: 'Unauthorized Access',
            malware: 'Malware',
            policy_violation: 'Policy Violation',
            other: 'Other',
        };
        return labels[category] || category;
    };

    const getStatusBadge = (status) => {
        const badges = {
            open: 'badge-active',
            investigating: 'badge-mitigated',
            resolved: 'badge-resolved',
            closed: 'badge-low',
        };
        return badges[status] || '';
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
                    <h1 className="page-title">Incident Reporting</h1>
                    <p className="page-subtitle">Log and track security incidents</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    🚨 Report Incident
                </button>
            </div>

            {incidents.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Incident</th>
                                <th>Category</th>
                                <th>Severity</th>
                                <th>Status</th>
                                <th>Reported By</th>
                                <th>Reported At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {incidents.map((incident) => (
                                <tr key={incident.id}>
                                    <td>
                                        <div>
                                            <div style={{ fontWeight: 500 }}>{incident.title}</div>
                                            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                {incident.description.substring(0, 60)}...
                                            </div>
                                        </div>
                                    </td>
                                    <td>{getCategoryLabel(incident.category)}</td>
                                    <td><span className={`badge badge-${incident.severity}`}>{incident.severity}</span></td>
                                    <td>
                                        <select
                                            className="form-select"
                                            style={{ width: 'auto', padding: '0.5rem' }}
                                            value={incident.status}
                                            onChange={(e) => handleStatusChange(incident.id, e.target.value)}
                                        >
                                            <option value="open">Open</option>
                                            <option value="investigating">Investigating</option>
                                            <option value="resolved">Resolved</option>
                                            <option value="closed">Closed</option>
                                        </select>
                                    </td>
                                    <td>{incident.reportedBy || 'Anonymous'}</td>
                                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        {formatDate(incident.reportedAt)}
                                    </td>
                                    <td>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(incident.id)}>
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
                        <div className="empty-state-icon">📋</div>
                        <h3>No incidents reported</h3>
                        <p>Click "Report Incident" to log a new security incident</p>
                    </div>
                </div>
            )}

            {/* Report Incident Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000,
                }}>
                    <div className="card fade-in" style={{ width: '100%', maxWidth: 500 }}>
                        <div className="card-header">
                            <h3 className="card-title">Report Security Incident</h3>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Incident Title</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Brief description of the incident"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select
                                    className="form-select"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="data_breach">Data Breach</option>
                                    <option value="unauthorized_access">Unauthorized Access</option>
                                    <option value="malware">Malware</option>
                                    <option value="policy_violation">Policy Violation</option>
                                    <option value="other">Other</option>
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
                                <label className="form-label">Reported By</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Your name"
                                    value={formData.reportedBy}
                                    onChange={(e) => setFormData({ ...formData, reportedBy: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-input"
                                    rows="4"
                                    placeholder="Detailed description of what happened..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                ></textarea>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    Submit Report
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Incidents;
