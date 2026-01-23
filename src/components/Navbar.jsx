import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Plus, LogOut } from 'lucide-react';
import { supabase } from '../supabase';
import './Navbar.css';

const Navbar = ({ onOpenAddCatch, onOpenCheckIn, todayCheckIns = [], userProfile, onlineUsers = [] }) => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    const fishermen = ['Oliver', 'Sebastián', 'Jeleník', 'Mareček'];

    const toggleMenu = () => setIsOpen(!isOpen);
    const closeMenu = () => setIsOpen(false);

    const handleLogout = async () => {
        if (window.confirm("Odhlásiť sa?")) {
            await supabase.auth.signOut();
            window.location.reload();
        }
    };

    // Link helper to highlight active page
    const NavLink = ({ to, children }) => {
        const isActive = location.pathname === to;
        return (
            <Link
                to={to}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
            >
                {children}
            </Link>
        );
    };

    return (
        <nav className="navbar">
            <div className="navbar-content">
                {/* Logo & User Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <Link to="/" className="logo" onClick={closeMenu} style={{ display: 'flex', alignItems: 'center' }}>
                        <img
                            src="/fish-logo.png"
                            alt="Ryby APP"
                            style={{
                                height: '40px',
                                width: 'auto',
                                transform: 'scaleX(-1)'
                            }}
                        />
                    </Link>

                    {/* Logged User Avatar */}
                    {userProfile && (
                        <div style={{ position: 'relative' }}>
                            <img
                                src={userProfile.avatar_url}
                                alt={userProfile.fisherman_name}
                                style={{ width: '30px', height: '30px', borderRadius: '50%', border: '1px solid var(--primary)' }}
                                title={`Prihlásený: ${userProfile.fisherman_name}`}
                            />
                            <div style={{
                                position: 'absolute', bottom: -2, right: -2,
                                width: '10px', height: '10px', borderRadius: '50%',
                                backgroundColor: '#4ade80', border: '1px solid #000'
                            }} title="Online" />
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>

                    {/* Status Icons pre Dochádzku (Pri vode) */}
                    <div style={{ display: 'flex', gap: '5px' }}>
                        {fishermen.map(f => {
                            const isCheckedIn = todayCheckIns.includes(f);
                            const initial = f.charAt(0);

                            // Check if this fisherman is ONLINE in APP right now
                            const isOnlineInApp = onlineUsers.some(u => u.user === f);

                            return (
                                <div
                                    key={f}
                                    onClick={() => onOpenCheckIn(f)}
                                    style={{
                                        width: '24px', height: '24px',
                                        background: isCheckedIn ? '#4ade80' : '#ef4444',
                                        color: '#1e293b',
                                        borderRadius: '6px',
                                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                                        fontWeight: 'bold', fontSize: '14px',
                                        cursor: 'pointer',
                                        border: isOnlineInApp ? '2px solid white' : '1px solid #0f172a', // Highlight if online in app
                                        position: 'relative',
                                        boxShadow: isOnlineInApp ? '0 0 5px white' : 'none'
                                    }}
                                    title={`${f}${isCheckedIn ? ' (Pri vode)' : ''}${isOnlineInApp ? ' (Online v appke)' : ''}`}
                                >
                                    {initial}
                                </div>
                            );
                        })}
                    </div>

                    {/* Add Catch Button */}
                    <button
                        onClick={onOpenAddCatch}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <div style={{
                            width: '24px', height: '24px', borderRadius: '50%',
                            border: '2px solid var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center'
                        }}>
                            <Plus size={16} color="var(--primary)" strokeWidth={3} />
                        </div>
                    </button>

                    {/* Hamburger Icon */}
                    <button className="menu-toggle" onClick={toggleMenu} aria-label="Menu">
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>

                {/* Menu Items */}
                <div className={`nav-menu ${isOpen ? 'open' : ''}`}>
                    {userProfile && (
                        <div style={{ padding: '0.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            Užívateľ: <span style={{ color: '#fff' }}>{userProfile.fisherman_name}</span>
                        </div>
                    )}
                    <NavLink to="/">Štatistiky</NavLink>
                    <NavLink to="/gallery">Galéria</NavLink>
                    <NavLink to="/attendance">Dochádzka</NavLink>
                    <NavLink to="/notes">Poznámky</NavLink>

                    <button
                        onClick={handleLogout}
                        className="nav-link"
                        style={{ background: 'transparent', border: 'none', color: '#f87171', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center', fontSize: '1.2rem', marginTop: '1rem', cursor: 'pointer' }}
                    >
                        <LogOut size={20} /> Odhlásiť sa
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
