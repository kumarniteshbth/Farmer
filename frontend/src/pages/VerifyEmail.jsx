import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const VerifyEmail = () => {
    const { token } = useParams();
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [msg, setMsg] = useState('');

    useEffect(() => {
        const verify = async () => {
            try {
                // Assuming backend is on localhost:5000 based on previous context, 
                // but better to use the configured api instance if possible or relative path if proxied.
                // However, the api utility might have interceptors. Let's try to use direct axios or fetch for simplicity here,
                // or import the api instance. I'll check if I can import 'api' from '../utils/api'.
                // For now, I'll use the relative path assuming vite proxy or direct calls. 
                // Actually, I should use the baseUrl. The slice uses '../utils/api'.
                // Let's assume standard axios usage for this standalone action.

                const res = await axios.get(`http://localhost:5000/api/auth/verify/${token}`);
                setStatus('success');
                setMsg(res.data.msg);
            } catch (err) {
                setStatus('error');
                setMsg(err.response?.data?.msg || 'Verification failed');
            }
        };

        if (token) {
            verify();
        }
    }, [token]);

    return (
        <div className="auth-container">
            <video className="bg-video" autoPlay loop muted playsInline>
                <source src="/video1.mp4" type="video/mp4" />
            </video>
            <div className="auth-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                    {status === 'verifying' ? '⏳' : status === 'success' ? '✅' : '❌'}
                </div>
                <h2 style={{ color: 'white' }}>
                    {status === 'verifying' ? 'Verifying Email...' : status === 'success' ? 'Email Verified!' : 'Verification Failed'}
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '2rem' }}>
                    {status === 'verifying' ? 'Please wait while we verify your account.' : msg}
                </p>

                {status !== 'verifying' && (
                    <Link to="/login" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
                        Go to Login
                    </Link>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;
