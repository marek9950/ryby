import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { X, User, Calendar, LogIn, MapPin } from 'lucide-react';

const CheckInModal = ({ onClose, onSave, preselectedFisherman }) => {
    const fishermen = ['Oliver', 'Sebastián', 'Jeleník', 'Mareček'];

    // Ak je predvybratý, použijeme ho. Inak prvého v zozname.
    const [selectedFisherman, setSelectedFisherman] = useState(preselectedFisherman || fishermen[0]);

    const [showDatePicker, setShowDatePicker] = useState(false);

    const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
    const [location, setLocation] = useState('Vachalkov');
    const [isNewLocation, setIsNewLocation] = useState(false);
    const [locations, setLocations] = useState(['Vachalkov', 'Váh', 'Súkromák']);
    const [loading, setLoading] = useState(false);

    // Ak sa zmení prop (napr. reopen okna), updatni state
    useEffect(() => {
        if (preselectedFisherman) {
            setSelectedFisherman(preselectedFisherman);
        }
    }, [preselectedFisherman]);

    const handleCheckIn = async () => {
        setLoading(true);
        try {
            const { data: existing } = await supabase
                .from('fishing_days')
                .select('*')
                .eq('date', checkInDate)
                .eq('fisherman', selectedFisherman);

            if (existing && existing.length > 0) {
                // Už je in, len zavrieme
                onClose();
                return;
            }

            const { error } = await supabase
                .from('fishing_days')
                .insert([{
                    date: checkInDate,
                    fisherman: selectedFisherman,
                    location: location
                }]);

            if (error) throw error;

            onSave();
            onClose();

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000,
            display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem'
        }}>
            <div style={{
                background: '#1e293b', padding: '2rem', borderRadius: '1rem',
                width: '100%', maxWidth: '350px', position: 'relative',
                border: '1px solid var(--border)'
            }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
                >
                    <X size={24} />
                </button>

                <h3 style={{ textAlign: 'center', marginBottom: '0.5rem', color: 'var(--primary)' }}>Príchod k vode 🎣</h3>
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    {preselectedFisherman ? 'Potvrdiť prítomnosť' : 'Kto dnes chytá?'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {/* Výber Rybára - Ak je PRESELECTED, ukáž len Text, nie select */}
                    {preselectedFisherman ? (
                        <div style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                            {preselectedFisherman}
                        </div>
                    ) : (
                        <div className="input-group">
                            <User size={18} className="input-icon" />
                            <select
                                value={selectedFisherman}
                                onChange={e => setSelectedFisherman(e.target.value)}
                                className="input-field"
                                style={{ fontSize: '1.1rem', fontWeight: 'bold' }}
                            >
                                {fishermen.map(f => <option key={f} value={f} style={{ color: '#000' }}>{f}</option>)}
                            </select>
                        </div>
                    )}

                    {/* Miesto */}
                    <div className="input-group">
                        <MapPin size={18} className="input-icon" />
                        {!isNewLocation ? (
                            <select
                                value={location}
                                onChange={e => {
                                    if (e.target.value === '+') setIsNewLocation(true);
                                    else setLocation(e.target.value);
                                }}
                                className="input-field"
                            >
                                {locations.map(l => <option key={l} value={l} style={{ color: '#000' }}>{l}</option>)}
                                <option value="+" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+ Pridať miesto</option>
                            </select>
                        ) : (
                            <div style={{ display: 'flex', width: '100%' }}>
                                <input
                                    type="text" placeholder="Názov miesta..." autoFocus
                                    onChange={e => setLocation(e.target.value)}
                                    className="input-field"
                                />
                                <button type="button" onClick={() => setIsNewLocation(false)} style={{ background: 'none', border: 'none', color: 'red' }}><X size={18} /></button>
                            </div>
                        )}
                    </div>

                    {/* Dátum */}
                    {showDatePicker ? (
                        <div className="input-group" style={{ border: '1px solid var(--primary)' }}>
                            <Calendar size={18} className="input-icon" color="var(--primary)" />
                            <input
                                type="date"
                                value={checkInDate}
                                onChange={e => setCheckInDate(e.target.value)}
                                className="input-field"
                                autoFocus
                            />
                        </div>
                    ) : (
                        <div
                            onClick={() => setShowDatePicker(true)}
                            style={{
                                fontSize: '0.85rem', color: 'var(--text-muted)',
                                textAlign: 'center', cursor: 'pointer', textDecoration: 'underline',
                                padding: '0.2rem', opacity: 0.8
                            }}
                        >
                            Dopísať staršiu dochádzku?
                        </div>
                    )}

                    <button
                        onClick={handleCheckIn}
                        disabled={loading}
                        style={{
                            marginTop: '0.5rem',
                            backgroundColor: 'var(--primary)', color: '#0f172a',
                            border: 'none', padding: '1rem', borderRadius: '0.5rem',
                            fontWeight: 'bold', fontSize: '1.1rem', cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                        }}
                    >
                        <LogIn size={20} />
                        {loading ? 'Zapisujem...' : 'Potvrdiť Pípnutie'}
                    </button>

                </div>

                <style>{`
            .input-group { display: flex; align-items: center; background: rgba(0,0,0,0.3); border-radius: 0.5rem; padding: 0.8rem; }
            .input-icon { margin-right: 0.8rem; opacity: 0.7; }
            .input-field { background: transparent; border: none; color: #fff; width: 100%; fontSize: 1rem; font-family: inherit; outline: none; }
        `}</style>
            </div>
        </div>
    );
};

export default CheckInModal;
