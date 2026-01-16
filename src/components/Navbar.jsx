import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Plus, MapPin } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ onOpenAddCatch, onToggleCheckIn, checkInStatus }) => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    const toggleMenu = () => setIsOpen(!isOpen);

    const closeMenu = () => setIsOpen(false);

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
                <Link to="/" className="logo" onClick={closeMenu}>
                    Ryby APP 🐟
                </Link>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>

                    {/* Check-in Button */}
                    <button
                        onClick={onToggleCheckIn}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <MapPin
                            size={24}
                            color={checkInStatus ? '#4ade80' : '#f87171'}
                            fill={checkInStatus ? '#4ade80' : 'none'}
                        />
                    </button>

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
                    <NavLink to="/">Štatistiky</NavLink>
                    <NavLink to="/gallery">Galéria</NavLink>
                    <NavLink to="/notes">Poznámky</NavLink>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
