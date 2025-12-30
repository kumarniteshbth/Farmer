import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchAlerts, addAlert, createAlert, markAllRead, deleteAlert } from "../store/alertSlice";
import io from 'socket.io-client';

const Alerts = () => {
    const dispatch = useDispatch();
    const { items: alerts, loading } = useSelector((state) => state.alerts);
    const { user } = useSelector((state) => state.auth);

    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");

    // Admin Form State
    const [showAdminForm, setShowAdminForm] = useState(false);
    const [newAlert, setNewAlert] = useState({
        message: '',
        severity: 'Medium',
        affectedCrop: '',
        targetLocation: 'All'
    });

    useEffect(() => {
        dispatch(fetchAlerts());
        // Mark all as read when visiting the page
        dispatch(markAllRead());

        const socket = io('http://localhost:5000');

        socket.on('newAlert', (alert) => {
            dispatch(addAlert(alert));
        });

        return () => socket.disconnect();
    }, [dispatch]);

    const handleAdminSubmit = (e) => {
        e.preventDefault();
        dispatch(createAlert(newAlert));
        setShowAdminForm(false);
        setNewAlert({ message: '', severity: 'Medium', affectedCrop: '', targetLocation: 'All' });
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this alert?')) {
            dispatch(deleteAlert(id));
        }
    };

    const filteredAlerts = alerts
        .filter((alert) => {
            if (filter === "high") return alert.severity === "High";
            return true;
        })
        .filter((alert) =>
            alert.message.toLowerCase().includes(search.toLowerCase()) ||
            alert.affectedCrop?.toLowerCase().includes(search.toLowerCase())
        );

    return (
        <div style={{ position: 'relative', minHeight: 'calc(100vh - 80px)', width: '100%', overflow: 'hidden' }}>
            <video
                autoPlay
                loop
                muted
                playsInline
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: -1,
                    filter: 'brightness(0.6)' // Darken slightly for readability
                }}
            >
                <source src="/alert.mp4" type="video/mp4" />
            </video>

            <div className="page-container" style={{ position: 'relative', zIndex: 1, color: 'white' }}>
                <div className="header-flex" style={{ marginBottom: '2rem' }}>
                    <div>
                        <h1 style={{ color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>📢 Real-Time Alerts</h1>
                        <p style={{ color: 'rgba(255,255,255,0.9)' }}>Stay updated with the latest pest and disease warnings.</p>
                    </div>
                    {user?.role === 'admin' && (
                        <button className="btn-primary" onClick={() => setShowAdminForm(!showAdminForm)}>
                            {showAdminForm ? 'Cancel' : '➕ Create Alert (Admin)'}
                        </button>
                    )}
                </div>

                {showAdminForm && (
                    <div className="glass-card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--primary)', background: 'rgba(0,0,0,0.7)' }}>
                        <h3>Broadcast New Alert</h3>
                        <form onSubmit={handleAdminSubmit} style={{ display: 'grid', gap: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Alert Message"
                                value={newAlert.message}
                                onChange={(e) => setNewAlert({ ...newAlert, message: e.target.value })}
                                required
                                style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
                            />
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <select
                                    value={newAlert.severity}
                                    onChange={(e) => setNewAlert({ ...newAlert, severity: e.target.value })}
                                    style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
                                >
                                    <option value="Low" style={{ color: 'black' }}>Low Severity</option>
                                    <option value="Medium" style={{ color: 'black' }}>Medium Severity</option>
                                    <option value="High" style={{ color: 'black' }}>High Severity</option>
                                </select>
                                <input
                                    type="text"
                                    placeholder="Affected Crop (Optional)"
                                    value={newAlert.affectedCrop}
                                    onChange={(e) => setNewAlert({ ...newAlert, affectedCrop: e.target.value })}
                                    style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
                                />
                            </div>
                            <button type="submit" className="btn-primary">Broadcast Alert</button>
                        </form>
                    </div>
                )}

                {/* Controls */}
                <div className="glass-card" style={{ marginBottom: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap", background: 'rgba(0,0,0,0.6)' }}>
                    <input
                        type="text"
                        placeholder="Search alerts..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ padding: "0.8rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", flex: 1, background: 'rgba(255,255,255,0.1)', color: 'white' }}
                    />
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        style={{ padding: "0.8rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: 'rgba(255,255,255,0.1)', color: 'white' }}
                    >
                        <option value="all" style={{ color: 'black' }}>All Alerts</option>
                        <option value="high" style={{ color: 'black' }}>High Severity</option>
                    </select>
                </div>

                {loading ? <p>Loading alerts...</p> : (
                    <div className="alerts-list">
                        {filteredAlerts.length === 0 ? <p>No alerts found.</p> : filteredAlerts.map((alert) => (
                            <div
                                key={alert._id}
                                className={`alert-card`}
                                style={{
                                    background: "rgba(0, 0, 0, 0.6)",
                                    backdropFilter: "blur(10px)",
                                    padding: "1.5rem",
                                    borderRadius: "12px",
                                    marginBottom: "1rem",
                                    borderLeft: `5px solid ${alert.severity === "High" ? "#ef4444" : alert.severity === "Medium" ? "#f59e0b" : "#10b981"
                                        }`,
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    position: 'relative',
                                    boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
                                    color: 'white'
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                                    <span
                                        style={{
                                            fontWeight: "bold",
                                            color: alert.severity === "High" ? "#ef4444" : alert.severity === "Medium" ? "#f59e0b" : "#10b981",
                                            textTransform: "uppercase",
                                            fontSize: "0.8rem",
                                        }}
                                    >
                                        {alert.severity} Severity
                                    </span>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)" }}>
                                            {new Date(alert.sentAt).toLocaleDateString()}
                                        </span>
                                        {user?.role === 'admin' && (
                                            <button
                                                onClick={() => handleDelete(alert._id)}
                                                style={{
                                                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: '#ff5252'
                                                }}
                                                title="Delete Alert"
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <h3 style={{ margin: "0 0 0.5rem 0", color: 'white' }}>{alert.message}</h3>
                                {alert.affectedCrop && (
                                    <p style={{ margin: 0, color: "rgba(255,255,255,0.8)", fontSize: "0.9rem" }}>
                                        🌱 Affected Crop: <strong style={{ color: '#4ade80' }}>{alert.affectedCrop}</strong>
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Alerts;
