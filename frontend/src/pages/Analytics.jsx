import React, { useState, useMemo, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchReports, addReport } from '../store/reportSlice';
import api from '../utils/api';
import SimpleChart from '../components/SimpleChart';
import io from 'socket.io-client';

const Analytics = () => {
    const dispatch = useDispatch();
    const { items: reports, loading } = useSelector((state) => state.reports);
    const [timeRange, setTimeRange] = useState('week'); // week, month, all
    const [chartType, setChartType] = useState('bar');

    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        // Fetch real data on mount if empty
        if (reports.length === 0) {
            dispatch(fetchReports());
        }

        // Fetch alerts safely
        api.get('/alerts')
            .then(res => {
                if (Array.isArray(res.data)) {
                    setAlerts(res.data);
                } else {
                    console.error("Alerts API returned non-array:", res.data);
                    setAlerts([]);
                }
            })
            .catch(err => {
                console.error("Failed to fetch alerts:", err);
                setAlerts([]);
            });

        // Listen for real-time new reports and alerts
        const socket = io('http://localhost:5000');
        socket.on('newReport', (newReport) => {
            dispatch(addReport(newReport));
        });

        socket.on('newAlert', (newAlert) => {
            setAlerts(prev => [newAlert, ...prev]);
        });

        return () => socket.disconnect();
    }, [dispatch, reports.length]);

    // Process data based on time range
    const filteredReports = useMemo(() => {
        const now = new Date();
        const filterDate = new Date();

        if (timeRange === 'week') {
            filterDate.setDate(now.getDate() - 7);
        } else if (timeRange === 'month') {
            filterDate.setMonth(now.getMonth() - 1);
        }

        // If no time range (all), just return all. If reports empty, return empty array.
        if (reports.length === 0) return [];

        return timeRange === 'all'
            ? reports
            : reports.filter(r => new Date(r.reportedAt) >= filterDate);
    }, [timeRange, reports]);

    // Calculate statistics from REAL data
    const stats = useMemo(() => {
        const totalReports = filteredReports.length;
        const highSeverity = filteredReports.filter(r => r.severityLevel === 'High').length;
        const mediumSeverity = filteredReports.filter(r => r.severityLevel === 'Medium').length;
        const lowSeverity = filteredReports.filter(r => r.severityLevel === 'Low').length;

        // Most affected crops
        const cropCounts = {};
        filteredReports.forEach(r => {
            cropCounts[r.cropName] = (cropCounts[r.cropName] || 0) + 1;
        });

        // Most common pests/diseases
        const pestDiseaseCounts = {};
        filteredReports.forEach(r => {
            pestDiseaseCounts[r.pestOrDiseaseName] = (pestDiseaseCounts[r.pestOrDiseaseName] || 0) + 1;
        });

        // Daily trend (last 7 days)
        const dailyTrend = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const count = filteredReports.filter(r => {
                const reportDate = new Date(r.reportedAt);
                return reportDate.toDateString() === date.toDateString();
            }).length;
            dailyTrend.push({ label: dateStr, value: count });
        }

        return {
            totalReports,
            highSeverity,
            mediumSeverity,
            lowSeverity,
            cropCounts,
            pestDiseaseCounts,
            dailyTrend
        };
    }, [filteredReports]);

    // Prepare chart data
    const cropChartData = Object.entries(stats.cropCounts)
        .map(([label, value]) => ({ label, value, color: `hsl(${Math.random() * 360}, 70%, 50%)` }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

    const pestDiseaseChartData = Object.entries(stats.pestDiseaseCounts)
        .map(([label, value]) => ({ label, value, color: `hsl(${Math.random() * 360}, 70%, 50%)` }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

    const severityChartData = [
        { label: 'High', value: stats.highSeverity, color: '#d32f2f' },
        { label: 'Medium', value: stats.mediumSeverity, color: '#f57c00' },
        { label: 'Low', value: stats.lowSeverity, color: '#388e3c' }
    ];

    const handleExport = () => {
        if (filteredReports.length === 0) {
            alert("No data to export!");
            return;
        }
        const dataStr = JSON.stringify({
            timeRange,
            stats,
            reports: filteredReports
        }, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    };

    return (
        <div className="container">
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 'var(--border-radius)',
                padding: '2rem',
                color: 'white',
                marginBottom: '2rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 700 }}>
                            📊 Pest & Disease Analytics (Real-Time)
                        </h1>
                        <p style={{ opacity: 0.9, margin: 0 }}>
                            Live insights from farmer reports
                        </p>
                    </div>
                    <button onClick={handleExport} className="btn-secondary" style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', color: 'white' }}>
                        📥 Export JSON
                    </button>
                </div>
            </div>

            {/* Time Range Filter */}
            <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <div>
                    <label>Time Range: </label>
                    <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} style={{ marginLeft: '0.5rem', padding: '0.5rem' }}>
                        <option value="week">Last 7 Days</option>
                        <option value="month">Last 30 Days</option>
                        <option value="all">All Time</option>
                    </select>
                </div>
                <div>
                    <label>Chart Type: </label>
                    <select value={chartType} onChange={(e) => setChartType(e.target.value)} style={{ marginLeft: '0.5rem', padding: '0.5rem' }}>
                        <option value="bar">Bar Chart</option>
                        <option value="line">Line Chart</option>
                    </select>
                </div>
            </div>

            {loading && reports.length === 0 ? <p>Loading real-time data...</p> : (
                <>
                    {/* Summary Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div className="card" style={{ borderTop: '4px solid #2196f3', textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#2196f3' }}>{stats.totalReports}</div>
                            <div>Total Reports</div>
                        </div>
                        <div className="card" style={{ borderTop: '4px solid #d32f2f', textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#d32f2f' }}>{stats.highSeverity}</div>
                            <div>High Severity</div>
                        </div>
                        <div className="card" style={{ borderTop: '4px solid #f57c00', textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#f57c00' }}>{stats.mediumSeverity}</div>
                            <div>Medium Severity</div>
                        </div>
                        <div className="card" style={{ borderTop: '4px solid #388e3c', textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#388e3c' }}>{stats.lowSeverity}</div>
                            <div>Low Severity</div>
                        </div>
                        <div className="card" style={{ borderTop: '4px solid #9c27b0', textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#9c27b0' }}>{alerts.length}</div>
                            <div>System Alerts</div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                        <div className="card">
                            <h3>📈 Daily Trend</h3>
                            <SimpleChart data={stats.dailyTrend} type={chartType} height={250} color="#667eea" />
                        </div>
                        <div className="card">
                            <h3>⚠️ Severity Distribution</h3>
                            <SimpleChart data={severityChartData} type="pie" height={250} />
                        </div>
                        <div className="card">
                            <h3>🌾 Most Affected Crops</h3>
                            <SimpleChart data={cropChartData} type={chartType} height={250} />
                        </div>
                        <div className="card">
                            <h3>🐛 Common Pests</h3>
                            <SimpleChart data={pestDiseaseChartData} type={chartType} height={250} />
                        </div>
                        <div className="card" style={{ gridColumn: '1 / -1' }}>
                            <h3>📢 Recent System Alerts</h3>
                            {alerts.length === 0 ? <p>No system alerts yet.</p> : (
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {alerts.slice(0, 5).map(alert => (
                                        <li key={alert._id} style={{ padding: '0.5rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                                            <span><strong>{alert.severity}:</strong> {alert.message}</span>
                                            <span style={{ fontSize: '0.8rem', color: '#777' }}>{new Date(alert.sentAt).toLocaleDateString()}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </>
            )}

            {reports.length === 0 && !loading && (
                <div className="card" style={{ textAlign: 'center', marginTop: '2rem', padding: '3rem' }}>
                    <h3>No reports found yet 📉</h3>
                    <p>Be the first to create a report to see real-time analytics!</p>
                </div>
            )}
        </div>
    );
};

export default Analytics;
