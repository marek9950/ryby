import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import '../index.css';

const Home = ({ refreshTrigger }) => {
  const [catches, setCatches] = useState([]);
  const [ratingData, setRatingData] = useState([]);
  const [weightData, setWeightData] = useState([]);

  const [loading, setLoading] = useState(true);

  const fishermen = ['Oliver', 'Sebastián', 'Jeleník', 'Mareček'];
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

  const fetchData = async () => {
    try {
      const { data: catchesData, error: catchesError } = await supabase.from('catches').select('*');
      if (catchesError) throw catchesError;

      const { data: daysData, error: daysError } = await supabase.from('fishing_days').select('*');
      if (daysError) throw daysError;

      setCatches(catchesData || []);
      calculateStats(catchesData || [], daysData || []);

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const calculateStats = (catchesList, daysList) => {
    const statsRating = {};
    const statsWeight = {};

    fishermen.forEach(name => {
      const fisherCatches = catchesList.filter(c => c.fisherman === name);
      const fisherDays = daysList.filter(d => d.fisherman === name);

      const totalFish = fisherCatches.length;
      const totalWeight = fisherCatches.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);

      let uniqueDaysCount = fisherDays.length;
      if (uniqueDaysCount === 0 && totalFish > 0) {
        uniqueDaysCount = new Set(fisherCatches.map(c => c.catch_date)).size;
      }

      const rating = uniqueDaysCount > 0 ? (totalFish / uniqueDaysCount).toFixed(2) : 0;
      if (totalFish > 0 || uniqueDaysCount > 0) {
        if (rating > 0) statsRating[name] = parseFloat(rating);
      }

      const weightPerf = uniqueDaysCount > 0 ? (totalWeight / uniqueDaysCount).toFixed(2) : 0;
      if (totalFish > 0 || uniqueDaysCount > 0) {
        if (weightPerf > 0) statsWeight[name] = parseFloat(weightPerf);
      }
    });

    setRatingData(Object.keys(statsRating).map(name => ({ name, value: statsRating[name] })));
    setWeightData(Object.keys(statsWeight).map(name => ({ name, value: statsWeight[name] })));
  };

  // Custom label funkcia s "offsetom" pre striedanie pozícií (zigzag)
  // index nám povie poradie. Striedame 0.5 (stred) a 0.75 (vonkajšok) pre lepšiu čitateľnosť malých kúskov
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value, fill, index }) => {
    const RADIAN = Math.PI / 180;
    // Logika pre "odskakovanie": párne indexy bližšie k stredu (0.45), nepárne ďalej (0.75)
    // To vytvorí 2 kruhy hodnôt
    const radiusMultiplier = index % 2 === 0 ? 0.5 : 0.75;
    const radius = innerRadius + (outerRadius - innerRadius) * radiusMultiplier;

    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <g>
        {/* Bublina (kruhové pozadie) */}
        <circle cx={x} cy={y} r="14" fill="white" stroke={fill} strokeWidth="2" filter="drop-shadow(0px 1px 2px rgba(0,0,0,0.3))" />

        {/* Text */}
        <text
          x={x} y={y}
          fill={fill} // Text má farbu segmentu
          textAnchor="middle"
          dominantBaseline="central"
          style={{ fontSize: '12px', fontWeight: 'bold' }}
        >
          {value}
        </text>
      </g>
    );
  };

  return (
    <div className="container" style={{ padding: '1rem', paddingBottom: '2rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Rybárske Štatistiky</h2>

      {/* 1. GRAF - FISHING RATING */}
      <div className="chart-card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '0.2rem' }}>Fishing Rating</h3>
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priemer kusov na deň</p>

        {ratingData.length > 0 ? (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={ratingData}
                  cx="50%" cy="50%"
                  innerRadius={0}
                  outerRadius={105}
                  paddingAngle={0}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                >
                  {ratingData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Žiadne dáta</div>
        )}
      </div>

      {/* 2. GRAF - WEIGHT PERFORMANCE */}
      <div className="chart-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '0.2rem' }}>Váhový Priemer</h3>
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priemer kg na deň</p>

        {weightData.length > 0 ? (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={weightData}
                  cx="50%" cy="50%"
                  innerRadius={0}
                  outerRadius={105}
                  paddingAngle={0}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                >
                  {weightData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Žiadne dáta</div>
        )}
      </div>

      {/* ZOZNAM POSLEDNÝCH ÚLOVKOV */}
      <h3 style={{ marginLeft: '0.5rem', marginBottom: '1rem' }}>Posledné záznamy</h3>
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

      <style>{`
        .chart-card {
            background: var(--bg-card);
            padding: 1rem;
            border-radius: 1rem;
            border: 1px solid var(--border);
        }
      `}</style>
    </div>
  );
};

export default Home;
