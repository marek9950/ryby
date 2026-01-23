import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Trash2, Calendar, User, MapPin } from 'lucide-react';

const Attendance = () => {
    const [days, setDays] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDays = async () => {
        try {
            const { data, error } = await supabase
                .from('fishing_days')
                .select('*')
                .order('date', { ascending: false }); // Najnovšie hore

            if (error) throw error;
            setDays(data || []);
        } catch (error) {
            console.error('Error fetching days:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDays();
    }, []);

    const handleDelete = async (id, fisherman, date) => {
        if (window.confirm(`⚠️ Určite zmazať záznam?\n\nRybár: ${fisherman}\nDátum: ${date}`)) {
            try {
                const { error } = await supabase
                    .from('fishing_days')
                    .delete()
                    .eq('id', id);

                if (error) throw error;

                // Optimistický update UI
                setDays(days.filter(d => d.id !== id));
            } catch (error) {
                alert('Chyba pri mazaní: ' + error.message);
            }
        }
    };

    return (
        <div className="container" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Kniha Dochádzky 📖</h2>

            {loading ? (
                <div style={{ textAlign: 'center' }}>Načítavam...</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {days.length === 0 && <div style={{ textAlign: 'center', opacity: 0.6 }}>Žiadne záznamy</div>}

                    {days.map((item) => (
                        <div key={item.id} style={{
                            background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.8rem',
                            border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem'
                                }}>
                                    🐟
                                </div>
                                <div>
                                    <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.1rem' }}>{item.fisherman}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        <span><Calendar size={12} style={{ marginRight: '2px' }} /> {new Date(item.date).toLocaleDateString('sk-SK')}</span>
                                        <span style={{ margin: '0 4px' }}>•</span>
                                        <span><MapPin size={12} style={{ marginRight: '2px' }} /> {item.location || 'Neznáme'}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleDelete(item.id, item.fisherman, item.date)}
                                style={{
                                    background: 'none', border: 'none', color: '#f87171',
                                    cursor: 'pointer', padding: '0.5rem'
                                }}
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Attendance;
