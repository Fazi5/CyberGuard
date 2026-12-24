import { useState, useEffect } from 'react';
import { scansAPI } from '../services/api';

function Scans() {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scanning, setScanning] = useState(false);
    const [formData, setFormData] = useState({
        target: '',
        scanType: 'website',
    });
    const [selectedScan, setSelectedScan] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchScans();
    }, []);

    const fetchScans = async () => {
        try {
            const response = await scansAPI.getAll();
            setScans(response.data);
        } catch (error) {
            console.error('Error fetching scans:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRunScan = async (e) => {
        e.preventDefault();
        setScanning(true);
        setError('');
        try {
            const response = await scansAPI.run(formData.target, formData.scanType);
            setSelectedScan(response.data);
            setFormData({ target: '', scanType: 'website' });
            fetchScans();
        } catch (error) {
            const message = error.response?.data?.message;
            setError([].concat(message || 'The scan could not be run').join('. '));
        } finally {
            setScanning(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this scan?')) {
            try {
                await scansAPI.delete(id);
                if (selectedScan?.id === id) setSelectedScan(null);
                fetchScans();
            } catch (error) {
                console.error('Error deleting scan:', error);
            }
        }
    };

    const getScanTypeIcon = (type) => {
        const icons = {
            website: '🌐',
            vulnerability: '🔓',
            port: '🔌',
            malware: '🦠',
            compliance: '📋',
        };
        return icons[type] || '🔍';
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
                    <h1 className="page-title">Security Scanner</h1>
                    <p className="page-subtitle">Run vulnerability and security scans</p>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Scan Form */}
                <div className="card grid-col-4">
                    <div className="card-header">
                        <h3 className="card-title">Run New Scan</h3>
                    </div>
                    <form onSubmit={handleRunScan}>
                        <div className="form-group">
                            <label className="form-label">Target</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="IP, domain, or hostname"
                                value={formData.target}
                                onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Scan Type</label>
                            <select
                                className="form-select"
                                value={formData.scanType}
                                onChange={(e) => setFormData({ ...formData, scanType: e.target.value })}
                            >
                                <option value="website">Website Check</option>
                                <option value="vulnerability">Vulnerability Scan (demo)</option>
                                <option value="port">Port Scan (demo)</option>
                                <option value="malware">Malware Scan (demo)</option>
                                <option value="compliance">Compliance Scan (demo)</option>
                            </select>
                        </div>
                        {error && <div className="alert alert-error">{error}</div>}
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={scanning}>
                            {scanning ? (
                                <>
                                    <span className="loading-spinner" style={{ width: 20, height: 20 }}></span>
                                    Scanning...
                                </>
                            ) : (
                                <>🔍 Start Scan</>
                            )}
                        </button>
                    </form>
                </div>

                {/* Scan Results */}
                <div className="card grid-col-8">
                    <div className="card-header">
                        <h3 className="card-title">Scan Results</h3>
                    </div>
                    {selectedScan ? (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div>
                                    <div style={{ fontSize: '1.125rem', fontWeight: 600 }}>
                                        {getScanTypeIcon(selectedScan.scanType)} {selectedScan.target}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        {selectedScan.scanType} scan{selectedScan.scanType !== 'website' && ' (demo data)'} • {selectedScan.duration}s • {formatDate(selectedScan.scannedAt)}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {selectedScan.results?.criticalCount > 0 && (
                                        <span className="badge badge-critical">{selectedScan.results.criticalCount} Critical</span>
                                    )}
                                    {selectedScan.results?.highCount > 0 && (
                                        <span className="badge badge-high">{selectedScan.results.highCount} High</span>
                                    )}
                                </div>
                            </div>

                            <div className="stats-grid" style={{ marginBottom: '1rem' }}>
                                <div className="stat-card critical" style={{ padding: '1rem' }}>
                                    <div className="stat-value" style={{ fontSize: '1.5rem' }}>{selectedScan.results?.criticalCount || 0}</div>
                                    <div className="stat-label">Critical</div>
                                </div>
                                <div className="stat-card high" style={{ padding: '1rem' }}>
                                    <div className="stat-value" style={{ fontSize: '1.5rem' }}>{selectedScan.results?.highCount || 0}</div>
                                    <div className="stat-label">High</div>
                                </div>
                                <div className="stat-card medium" style={{ padding: '1rem' }}>
                                    <div className="stat-value" style={{ fontSize: '1.5rem' }}>{selectedScan.results?.mediumCount || 0}</div>
                                    <div className="stat-label">Medium</div>
                                </div>
                                <div className="stat-card low" style={{ padding: '1rem' }}>
                                    <div className="stat-value" style={{ fontSize: '1.5rem' }}>{selectedScan.results?.lowCount || 0}</div>
                                    <div className="stat-label">Low</div>
                                </div>
                            </div>

                            {selectedScan.results?.openPorts && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <div style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Open Ports:</div>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {selectedScan.results.openPorts.map((port) => (
                                            <span key={port} className="badge" style={{ background: 'var(--bg-tertiary)' }}>{port}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedScan.results?.findings && selectedScan.results.findings.length > 0 && (
                                <div>
                                    <div style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Findings:</div>
                                    <div className="scan-results">
                                        {selectedScan.results.findings.map((finding, idx) => (
                                            <div
                                                key={idx}
                                                className={`scan-line ${finding.includes('[CRITICAL]') ? 'critical' : finding.includes('[HIGH]') ? 'high' : finding.includes('[MEDIUM]') ? 'medium' : 'low'}`}
                                            >
                                                {finding}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">🔍</div>
                            <h3>No scan selected</h3>
                            <p>Run a new scan or select one from the history</p>
                        </div>
                    )}
                </div>

                {/* Scan History */}
                <div className="card grid-col-12">
                    <div className="card-header">
                        <h3 className="card-title">Scan History</h3>
                    </div>
                    {scans.length > 0 ? (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Target</th>
                                        <th>Type</th>
                                        <th>Vulnerabilities</th>
                                        <th>Duration</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {scans.map((scan) => (
                                        <tr
                                            key={scan.id}
                                            style={{ cursor: 'pointer', background: selectedScan?.id === scan.id ? 'rgba(0, 255, 136, 0.05)' : undefined }}
                                            onClick={() => setSelectedScan(scan)}
                                        >
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span>{getScanTypeIcon(scan.scanType)}</span>
                                                    {scan.target}
                                                </div>
                                            </td>
                                            <td style={{ textTransform: 'capitalize' }}>{scan.scanType}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.25rem' }}>
                                                    {scan.results?.criticalCount > 0 && (
                                                        <span className="badge badge-critical" style={{ padding: '0.125rem 0.5rem' }}>{scan.results.criticalCount}</span>
                                                    )}
                                                    {scan.results?.highCount > 0 && (
                                                        <span className="badge badge-high" style={{ padding: '0.125rem 0.5rem' }}>{scan.results.highCount}</span>
                                                    )}
                                                    {scan.results?.mediumCount > 0 && (
                                                        <span className="badge badge-medium" style={{ padding: '0.125rem 0.5rem' }}>{scan.results.mediumCount}</span>
                                                    )}
                                                    {scan.results?.lowCount > 0 && (
                                                        <span className="badge badge-low" style={{ padding: '0.125rem 0.5rem' }}>{scan.results.lowCount}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>{scan.duration}s</td>
                                            <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                {formatDate(scan.scannedAt)}
                                            </td>
                                            <td>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={(e) => { e.stopPropagation(); handleDelete(scan.id); }}
                                                >
                                                    🗑️
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">📊</div>
                            <h3>No scans yet</h3>
                            <p>Run your first security scan to see results here</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Scans;
