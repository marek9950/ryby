import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './supabase';
import Navbar from './components/Navbar';
import AddCatchModal from './components/AddCatchModal';
import CheckInModal from './components/CheckInModal';
import Home from './pages/Home';
import Gallery from './pages/Gallery';
import Notes from './pages/Notes';
import Attendance from './pages/Attendance';
import Login from './pages/Login';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null); // { email, fisherman_name, avatar_url }
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [preselectedFisherman, setPreselectedFisherman] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Data states
  const [todayCheckIns, setTodayCheckIns] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    // 1. Získať session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) checkUserWhitelist(session.user);
      else setLoading(false);
    });

    // 2. Počúvať zmeny auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) checkUserWhitelist(session.user);
      else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Overenie, či je user v 'allowed_users'
  const checkUserWhitelist = async (user) => {
    try {
      const { data, error } = await supabase
        .from('allowed_users')
        .select('fisherman_name')
        .eq('email', user.email)
        .single();

      if (error || !data) {
        // Nie je na zozname -> Logout
        alert('Tvoj email nie je na zozname povolených rybárov! 🚫\nKontaktuj správcu.');
        await supabase.auth.signOut();
        return;
      }

      // Je na zozname -> Uložíme profil
      setUserProfile({
        email: user.email,
        fisherman_name: data.fisherman_name,
        avatar_url: user.user_metadata.avatar_url
      });

      // Inicializácia Presence
      setupPresence(user.email, data.fisherman_name, user.user_metadata.avatar_url);

    } catch (err) {
      console.error("Auth check failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Realtime Presence (Kto je online v apke)
  const setupPresence = (email, name, avatar) => {
    const channel = supabase.channel('online_users', {
      config: {
        presence: {
          key: email,
        },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        // Transform state to flat array
        const users = [];
        for (const key in state) {
          state[key].forEach(u => users.push(u));
        }
        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user: name,
            avatar: avatar,
            online_at: new Date().toISOString()
          });
        }
      });
  };

  // Check Today Fishing Status (Pre Navbar)
  const checkTodayStatus = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('fishing_days')
      .select('fisherman')
      .eq('date', today);

    if (data) {
      setTodayCheckIns(data.map(item => item.fisherman));
    }
  };

  useEffect(() => {
    checkTodayStatus();
  }, [refreshTrigger]);

  const handleOpenCheckIn = (fishermanName = null) => {
    // Ak klikne na štvorček, ale nevieme meno (napr. všeobecný checkin), použijeme vlastné meno ak je
    const target = fishermanName || (userProfile ? userProfile.fisherman_name : null);
    setPreselectedFisherman(target);
    setShowCheckInModal(true);
  };

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#fff' }}>Načítavam...</div>;

  if (!session || !userProfile) {
    return <Login />;
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="app-container">
          <Navbar
            onOpenAddCatch={() => setShowAddModal(true)}
            onOpenCheckIn={handleOpenCheckIn}
            todayCheckIns={todayCheckIns}
            userProfile={userProfile} // Prihlásený užívateľ
            onlineUsers={onlineUsers} // Kamoši online v apke
          />

          <main style={{ paddingBottom: '2rem' }}>
            <Routes>
              <Route path="/" element={<Home refreshTrigger={refreshTrigger} />} />
              <Route path="/attendance" element={<Attendance />} />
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

          {showCheckInModal && (
            <CheckInModal
              onClose={() => setShowCheckInModal(false)}
              onSave={() => setRefreshTrigger(prev => prev + 1)}
              preselectedFisherman={preselectedFisherman}
            />
          )}
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
