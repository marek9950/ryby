import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { X, Calendar, MapPin, User, Weight, Fish } from 'lucide-react';

const AddCatchModal = ({ onClose, onSave }) => {
    // Zoznamy - mali by byť ideálne v DB, ale pre rýchlosť ich dáme sem
    const fishermen = ['Oliver', 'Sebastián', 'Jeleník', 'Mareček', 'Domča'];
    const [locations, setLocations] = useState(['Vachalkov', 'Váh', 'Súkromák']);

    const baitTypes = ['Boilies', 'Kukurica', 'Kostnáč', 'Dážďovka', 'Rožek', 'Pelety', 'Puffa', 'Feeder Mix'];
    const [baitFlavors, setBaitFlavors] = useState(['Jahoda', 'Cesnak', 'Halibut', 'Krill', 'Med', 'Slivka', 'Ananás', 'Frankfurtská klobása']);

    const [isNewLocation, setIsNewLocation] = useState(false);
    const [isNewFlavor, setIsNewFlavor] = useState(false);
    const [isNewBaitType, setIsNewBaitType] = useState(false);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        fisherman: fishermen[0],
        catch_date: new Date().toISOString().split('T')[0],
        location: locations[0],
        weight: '',
        baitType: baitTypes[0],
        baitFlavor: baitFlavors[0]
    });

    // Načítanie existujúcich miest a príchutí z DB pre autocomplete (nepovinné ale fajn)
    useEffect(() => {
        const fetchMeta = async () => {
            const { data } = await supabase.from('catches').select('location, bait');
            if (data) {
                const locs = [...new Set(data.map(i => i.location))];
                setLocations(prev => [...new Set([...prev, ...locs])]);

                const flavors = [];
                data.forEach(c => {
                    if (c.bait && c.bait.includes(' - ')) {
                        const part = c.bait.split(' - ')[1];
                        if (part) flavors.push(part);
                    }
                });
                if (flavors.length > 0) setBaitFlavors(prev => [...new Set([...prev, ...flavors])]);
            }
        };
        fetchMeta();
    }, []);

    const handleWeightChange = (e) => {
        // Povolíme čísla, bodku a čiarku
        const val = e.target.value;
        setFormData({ ...formData, weight: val });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Validácia a konverzia váhy (ak user napíše 12,5 zmeníme na 12.5)
            let weightStr = formData.weight.replace(',', '.');
            const numericWeight = parseFloat(weightStr);

            if (isNaN(numericWeight)) {
                alert("Prosím zadaj správnu váhu (napr. 4,5)");
                setLoading(false);
                return;
            }

            const finalBait = `${formData.baitType} - ${formData.baitFlavor}`;

            const { error } = await supabase
                .from('catches')
                .insert([{
                    fisherman: formData.fisherman,
                    catch_date: formData.catch_date,
                    location: formData.location,
                    weight: numericWeight,
                    bait: finalBait
                }]);

            if (error) throw error;

            onSave(); // Callback na refresh dát
            onClose(); // Zatvoriť okno

        } catch (error) {
            alert('Chyba: ' + error.message);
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
                width: '100%', maxWidth: '400px', maxHeight: '90vh', overflowY: 'auto', position: 'relative',
                border: '1px solid var(--border)'
            }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
                >
                    <X size={24} />
                </button>

                <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>Nový Úlovok 🐟</h3>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {/* Rybár */}
                    <div>
                        <label className="label-sm">Rybár</label>
                        <div className="input-group">
                            <User size={18} className="input-icon" />
                            <select
                                value={formData.fisherman}
                                onChange={e => setFormData({ ...formData, fisherman: e.target.value })}
                                className="input-field"
                            >
                                {fishermen.map(f => <option key={f} value={f} style={{ color: '#000' }}>{f}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Dátum */}
                    <div>
                        <label className="label-sm">Dátum</label>
                        <div className="input-group">
                            <Calendar size={18} className="input-icon" />
                            <input
                                type="date"
                                value={formData.catch_date}
                                onChange={e => setFormData({ ...formData, catch_date: e.target.value })}
                                className="input-field"
                            />
                        </div>
                    </div>

                    {/* Miesto */}
                    <div>
                        <label className="label-sm">Miesto</label>
                        <div className="input-group">
                            <MapPin size={18} className="input-icon" />
                            {!isNewLocation ? (
                                <select
                                    value={formData.location}
                                    onChange={e => {
                                        if (e.target.value === '+') setIsNewLocation(true);
                                        else setFormData({ ...formData, location: e.target.value });
                                    }}
                                    className="input-field"
                                >
                                    {locations.map(l => <option key={l} value={l} style={{ color: '#000' }}>{l}</option>)}
                                    <option value="+" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+ Nové miesto</option>
                                </select>
                            ) : (
                                <div style={{ display: 'flex', width: '100%' }}>
                                    <input
                                        type="text" placeholder="Názov miesta..." autoFocus
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                        className="input-field"
                                    />
                                    <button type="button" onClick={() => setIsNewLocation(false)} style={{ background: 'none', border: 'none', color: 'red' }}><X size={18} /></button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Váha */}
                    <div>
                        <label className="label-sm">Váha (kg)</label>
                        <div className="input-group">
                            <Weight size={18} className="input-icon" />
                            <input
                                type="text"
                                inputMode="decimal"
                                placeholder="0,00"
                                value={formData.weight}
                                onChange={handleWeightChange}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    {/* Návnada - Dvojitá */}
                    <div>
                        <label className="label-sm">Návnada (Typ - Príchuť)</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', padding: '0.5rem' }}>
                            <Fish size={18} style={{ opacity: 0.7 }} />

                            {/* Typ */}
                            {!isNewBaitType ? (
                                <select
                                    value={formData.baitType}
                                    onChange={e => {
                                        if (e.target.value === '+') setIsNewBaitType(true);
                                        else setFormData({ ...formData, baitType: e.target.value });
                                    }}
                                    style={{ background: 'transparent', border: 'none', color: '#fff', flex: 1, fontSize: '0.9rem' }}
                                >
                                    {baitTypes.map(t => <option key={t} value={t} style={{ color: '#000' }}>{t}</option>)}
                                    <option value="+" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+ Nový typ</option>
                                </select>
                            ) : (
                                <div style={{ display: 'flex', flex: 1 }}>
                                    <input
                                        type="text" placeholder="Typ..." autoFocus
                                        onChange={e => setFormData({ ...formData, baitType: e.target.value })}
                                        style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '0.9rem' }}
                                    />
                                    <button type="button" onClick={() => setIsNewBaitType(false)} style={{ background: 'none', border: 'none', color: 'red' }}><X size={18} /></button>
                                </div>
                            )}

                            <span style={{ color: 'var(--text-muted)' }}>-</span>

                            {/* Príchuť */}
                            {!isNewFlavor ? (
                                <select
                                    value={formData.baitFlavor}
                                    onChange={e => {
                                        if (e.target.value === '+') setIsNewFlavor(true);
                                        else setFormData({ ...formData, baitFlavor: e.target.value });
                                    }}
                                    style={{ background: 'transparent', border: 'none', color: '#fff', flex: 1, fontSize: '0.9rem' }}
                                >
                                    {baitFlavors.map(f => <option key={f} value={f} style={{ color: '#000' }}>{f}</option>)}
                                    <option value="+" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+ Nová príchuť</option>
                                </select>
                            ) : (
                                <div style={{ display: 'flex', flex: 1 }}>
                                    <input
                                        type="text" placeholder="Príchuť..." autoFocus
                                        onChange={e => setFormData({ ...formData, baitFlavor: e.target.value })}
                                        style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '0.9rem' }}
                                    />
                                    <button type="button" onClick={() => setIsNewFlavor(false)} style={{ background: 'none', border: 'none', color: 'red' }}><X size={18} /></button>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            marginTop: '1rem',
                            backgroundColor: 'var(--primary)', color: '#0f172a',
                            border: 'none', padding: '1rem', borderRadius: '0.5rem',
                            fontWeight: 'bold', fontSize: '1.1rem', cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Ukladám...' : 'Uložiť Záznam'}
                    </button>

                </form>

                <style>{`
            .label-sm { display: block; margin-bottom: 0.4rem; font-size: 0.85rem; color: var(--text-muted); }
            .input-group { display: flex; align-items: center; background: rgba(0,0,0,0.3); border-radius: 0.5rem; padding: 0.5rem; }
            .input-icon { margin-right: 0.5rem; opacity: 0.7; }
            .input-field { background: transparent; border: none; color: #fff; width: 100%; fontSize: 1rem; font-family: inherit; outline: none; }
        `}</style>
            </div>
        </div>
    );
};

export default AddCatchModal;
