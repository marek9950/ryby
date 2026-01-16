import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Plus, X, Calendar, MapPin, User, Weight, Fish } from 'lucide-react';
import '../index.css';

const Home = () => {
  const [catches, setCatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [ratingData, setRatingData] = useState([]);

  // Zoznam rybárov
  const fishermen = ['Oliver', 'Sebastián', 'Jeleník', 'Mareček', 'Domča'];

  // Zoznam miest (dynamicky sa bude dopĺňať z DB, ale začneme s týmito)
  const [locations, setLocations] = useState(['Vachalkov', 'Váh', 'Súkromák']);
  const [isNewLocation, setIsNewLocation] = useState(false);

  // Formulár state
  const [formData, setFormData] = useState({
    fisherman: fishermen[0],
    catch_date: new Date().toISOString().split('T')[0],
    location: locations[0],
    weight: '',
    bait: ''
  });

  // Farby pre graf
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

  // 1. Načítanie dát
  const fetchData = async () => {
    try {
      const { data, error } = await supabase
        .from('catches')
        .select('*');

      if (error) throw error;

      setCatches(data || []);
      calculateRatings(data || []);

      // Aktualizácia zoznamu miest z existujúcich dát
      const existingLocs = [...new Set(data.map(item => item.location))];
      if (existingLocs.length > 0) {
        // Spojíme unikátne miesta s defaultnými a odstránime duplicity (ak nejaké sú)
        setLocations(prev => [...new Set([...prev, ...existingLocs])]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Výpočet Fishing Ratingu
  const calculateRatings = (data) => {
    // Logika: Počet rýb / Počet unikátnych dní lovu pre každého rybára
    const stats = {};

    fishermen.forEach(name => {
      const fisherCatches = data.filter(c => c.fisherman === name);
      const totalFish = fisherCatches.length;

      // Získame unikátne dni (Set odstráni duplicity)
      const uniqueDays = new Set(fisherCatches.map(c => c.catch_date)).size;

      // Ak má 0 dní, rating je 0. Inak: ryby / dni
      // (Pozor: ak má 0 rýb na 0 dní, je to 0. Ak má 0 rýb ale bol 1 deň (zadal záznam s 0 váhou?), tak 0)
      // V našom prípade záznam = úlovok, takže uniqueDays bude vždy <= totalFish
      // Ak niekto chytil 5 rýb za 15 dní, museli by sme mať 15 dní evidovaných.
      // KEĎŽE EVIDUJEME LEN ÚLOVKY:
      // Rating bude len: (Počet rýb) / (Počet dní kedy niečo chytil).
      // *Poznámka pre užívateľa: Na presný rating "úspešnosti" by sme museli evidovať aj dni "bez ryby".*
      // Zatiaľ použijeme tento vzorec z dostupných dát.

      const rating = uniqueDays > 0 ? (totalFish / uniqueDays).toFixed(2) : 0;

      if (totalFish > 0) {
        stats[name] = parseFloat(rating);
      }
    });

    // Formát pre Recharts
    const chartData = Object.keys(stats).map(name => ({
      name,
      value: stats[name]
    }));

    setRatingData(chartData);
  };

  // 3. Odoslanie formulára
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('catches')
        .insert([formData]);

      if (error) throw error;

      setShowModal(false);
      fetchData(); // Obnoviť dáta
      // Reset formulára (okrem mena a miesta, aby sa ľahšie pridávalo ďalšie)
      setFormData(prev => ({ ...prev, weight: '', bait: '' }));
      alert('Záznam uložený! 🎣');
    } catch (error) {
      alert('Chyba: ' + error.message);
    }
  };

  return (
    <div className="container" style={{ padding: '1rem', paddingBottom: '5rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Rybárske Štatistiky</h2>

      {/* GRAFY */}
      <div style={{
        background: 'var(--bg-card)', padding: '1rem',
        borderRadius: '1rem', marginBottom: '2rem', border: '1px solid var(--border)',
        minHeight: '300px'
      }}>
        <h3 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Fishing Rating</h3>
        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Priemer kusov na úspešný deň
        </p>

        {ratingData.length > 0 ? (
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={ratingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {ratingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '3rem' }}>
            Zatiaľ žiadne dáta pre graf.
          </div>
        )}
      </div>

      {/* ZOZNAM POSLEDNÝCH ÚLOVKOV (Jednoduchý) */}
      <h3 style={{ marginLeft: '0.5rem', marginBottom: '1rem' }}>Posledné úlovky</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        {catches.slice().reverse().slice(0, 5).map((item) => (
          <div key={item.id} style={{
            background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.8rem',
            border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{item.fisherman}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.location} • {new Date(item.catch_date).toLocaleDateString('sk-SK')}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{item.weight} kg</div>
              <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>{item.bait}</div>
            </div>
          </div>
        ))}
        {catches.length === 0 && <div style={{ textAlign: 'center', opacity: 0.5 }}>Žiadne záznamy</div>}
      </div>

      {/* PLÁVAJÚCE TLAČIDLO + (FAB) */}
      <button
        onClick={() => setShowModal(true)}
        style={{
          position: 'fixed', bottom: '2rem', right: '1.5rem',
          width: '3.5rem', height: '3.5rem', borderRadius: '50%',
          backgroundColor: 'var(--primary)', border: 'none',
          boxShadow: '0 4px 15px rgba(0,0,0,0.5)', cursor: 'pointer',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 100
        }}
      >
        <Plus size={32} color="#0f172a" />
      </button>

      {/* MODAL OKNO */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 200,
          display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem'
        }}>
          <div style={{
            background: '#1e293b', padding: '2rem', borderRadius: '1rem',
            width: '100%', maxWidth: '400px', position: 'relative',
            maxHeight: '90vh', overflowY: 'auto'
          }}>
            <button
              onClick={() => setShowModal(false)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: '#fff' }}
            >
              <X size={24} />
            </button>

            <h3 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Nový Úlovok 🐟</h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* Rybár */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Rybár</label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', padding: '0.5rem' }}>
                  <User size={18} style={{ marginRight: '0.5rem', opacity: 0.7 }} />
                  <select
                    value={formData.fisherman}
                    onChange={e => setFormData({ ...formData, fisherman: e.target.value })}
                    style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '1rem' }}
                  >
                    {fishermen.map(f => <option key={f} value={f} style={{ color: '#000' }}>{f}</option>)}
                  </select>
                </div>
              </div>

              {/* Dátum */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Dátum</label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', padding: '0.5rem' }}>
                  <Calendar size={18} style={{ marginRight: '0.5rem', opacity: 0.7 }} />
                  <input
                    type="date"
                    value={formData.catch_date}
                    onChange={e => setFormData({ ...formData, catch_date: e.target.value })}
                    style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '1rem', fontFamily: 'inherit' }}
                  />
                </div>
              </div>

              {/* Miesto */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Miesto</label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', padding: '0.5rem' }}>
                  <MapPin size={18} style={{ marginRight: '0.5rem', opacity: 0.7 }} />
                  {!isNewLocation ? (
                    <select
                      value={formData.location}
                      onChange={e => {
                        if (e.target.value === '+ Pridať nové') setIsNewLocation(true);
                        else setFormData({ ...formData, location: e.target.value });
                      }}
                      style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '1rem' }}
                    >
                      {locations.map(l => <option key={l} value={l} style={{ color: '#000' }}>{l}</option>)}
                      <option value="+ Pridať nové" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+ Pridať nové miesto</option>
                    </select>
                  ) : (
                    <div style={{ display: 'flex', width: '100%' }}>
                      <input
                        type="text" placeholder="Názov miesta..." autoFocus
                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                        style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%' }}
                      />
                      <button type="button" onClick={() => setIsNewLocation(false)} style={{ background: 'none', border: 'none', color: 'red' }}><X size={18} /></button>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                {/* Váha */}
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Váha (kg)</label>
                  <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', padding: '0.5rem' }}>
                    <Weight size={18} style={{ marginRight: '0.5rem', opacity: 0.7 }} />
                    <input
                      type="number" step="0.01" placeholder="0.00"
                      value={formData.weight}
                      onChange={e => setFormData({ ...formData, weight: e.target.value })}
                      style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '1rem' }}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Návnada */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Návnada</label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', padding: '0.5rem' }}>
                  <Fish size={18} style={{ marginRight: '0.5rem', opacity: 0.7 }} />
                  <input
                    type="text" placeholder="napr. boilies..."
                    value={formData.bait}
                    onChange={e => setFormData({ ...formData, bait: e.target.value })}
                    style={{ background: 'transparent', border: 'none', color: '#fff', width: '100%', fontSize: '1rem', fontStyle: 'italic' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                style={{
                  marginTop: '1rem',
                  backgroundColor: 'var(--primary)', color: '#0f172a',
                  border: 'none', padding: '1rem', borderRadius: '0.5rem',
                  fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer'
                }}
              >
                Uložiť Úlovok
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
