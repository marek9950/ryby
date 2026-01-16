import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './supabase';
import Navbar from './components/Navbar';
import AddCatchModal from './components/AddCatchModal';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Notes from './pages/Notes';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [checkInStatus, setCheckInStatus] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Default užívateľ pre Check-in (zatiaľ napevno, neskôr settings)
  const CURRENT_USER = 'Oliver';

  // 1. Kontrola Check-inu pri štarte
  const checkTodayStatus = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('fishing_days')
      .select('*')
      .eq('date', today)
      .eq('fisherman', CURRENT_USER);

    if (data && data.length > 0) {
      setCheckInStatus(true);
    } else {
      setCheckInStatus(false);
    }
  };

  useEffect(() => {
    checkTodayStatus();
  }, []);

  // 2. Toggle Check-in
  const handleToggleCheckIn = async () => {
    const today = new Date().toISOString().split('T')[0];

    if (!checkInStatus) {
      // Check-in (Vytvoriť záznam)
      const { error } = await supabase
        .from('fishing_days')
        .insert([{ date: today, fisherman: CURRENT_USER, location: 'Neznáme' }]);

      if (!error) {
        setCheckInStatus(true);
        alert(`✅ Juchú! ${CURRENT_USER} je pri vode!`);
        setRefreshTrigger(prev => prev + 1); // Refresh Home stats
      }
    } else {
      // Check-out (Vymazať záznam - ak sa pomýlil)
      if (window.confirm("Naozaj zrušiť dnešný príchod k vode?")) {
        const { error } = await supabase
          .from('fishing_days')
          .delete()
          .eq('date', today)
          .eq('fisherman', CURRENT_USER);

        if (!error) {
          setCheckInStatus(false);
          setRefreshTrigger(prev => prev + 1);
        }
      }
    }
  };

  return (
    <ErrorBoundary>
      <Router>
        <div className="app-container">
          <Navbar
            onOpenAddCatch={() => setShowAddModal(true)}
            onToggleCheckIn={handleToggleCheckIn}
            checkInStatus={checkInStatus}
          />

          <main style={{ paddingBottom: '2rem' }}>
            <Routes>
              {/* Home dostane refreshTrigger, aby vedel kedy prekresliť grafy */}
              <Route path="/" element={<Home refreshTrigger={refreshTrigger} />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/notes" element={<Notes />} />
            </Routes>
          </main>

          {showAddModal && (
            <AddCatchModal
              onClose={() => setShowAddModal(false)}
              onSave={() => setRefreshTrigger(prev => prev + 1)}
            />
          )}
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
