import React, { useState } from 'react';
import { supabase } from '../supabase';

const Login = () => {
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: window.location.origin
                }
            });
            if (error) throw error;
        } catch (error) {
            alert('Chyba pri prihlasovaní: ' + error.message);
            setLoading(false);
        }
    };

    return (
        <div style={{
            height: '100vh',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            background: 'var(--bg-main)', color: 'var(--text-main)', padding: '2rem'
        }}>
            <img src="/fish-logo.png" alt="Ryby App" style={{ height: '100px', marginBottom: '2rem', transform: 'scaleX(-1)' }} />

            <h1 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Ryby APP 🎣</h1>
            <p style={{ marginBottom: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                Pre vstup do aplikácie sa musíš prihlásiť.
            </p>

            <button
                onClick={handleLogin}
                disabled={loading}
                style={{
                    backgroundColor: '#fff', color: '#000',
                    border: 'none', padding: '12px 24px', borderRadius: '50px',
                    fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '10px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                    transition: 'transform 0.2s'
                }}
            >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="G" style={{ width: '24px', height: '24px' }} />
                {loading ? 'Pripájam...' : 'Pokračovať cez Google'}
            </button>
        </div>
    );
};

export default Login;
