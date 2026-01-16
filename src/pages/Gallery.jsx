import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Upload, Loader2, Image as ImageIcon, Trash2 } from 'lucide-react';
import '../index.css';

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [logs, setLogs] = useState([]);

  // Pomocná funkcia na logovanie
  const addLog = (msg) => {
    // setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);
    console.log(msg);
  };

  // 1. Načítanie fotiek (Read)
  const fetchImages = async () => {
    addLog("Načítavam galériu...");
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error('Error fetching images:', error);
      addLog(`Chyba načítania: ${error.message}`);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  // 2. Nahrávanie fotiek (Upload)
  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    addLog(`Nahrávam: ${file.name}`);

    try {
      // A. Nahratie súboru do Storage ('uploads' bucket)
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('uploads')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // B. Získanie verejnej URL
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(filePath);

      // C. Uloženie záznamu do Databázy ('gallery' table)
      const { error: dbError } = await supabase
        .from('gallery')
        .insert([
          {
            name: file.name,
            url: publicUrl,
            // created_at sa doplní automaticky, ak je tak nastavené v DB, 
            // ale pre istotu môžeme nechať na default
          }
        ]);

      if (dbError) throw dbError;

      addLog("Hotovo!");
      setFile(null);
      document.getElementById('file-upload').value = null;

      // Obnovenie galérie
      fetchImages();

      alert('Úlovok úspešne pridaný! 🐟');

    } catch (error) {
      console.error('Upload error:', error);
      alert(`Chyba pri nahrávaní: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Galéria Úlovkov</h2>

      {/* Upload Sekcia */}
      <div style={{
        background: 'var(--bg-card)', padding: '1.5rem',
        borderRadius: '1rem', marginBottom: '2rem',
        border: '1px solid var(--border)', textAlign: 'center'
      }}>
        <h3 style={{ marginBottom: '1rem' }}>Pridať nový úlovok</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
          <input
            type="file" id="file-upload"
            onChange={(e) => setFile(e.target.files[0])}
            accept="image/*,video/*" // Povolíme aj videá
            style={{ color: 'var(--text-muted)' }}
          />
          <button
            onClick={handleUpload} disabled={!file || uploading}
            style={{
              backgroundColor: 'var(--primary)', color: '#0f172a',
              border: 'none', padding: '0.75rem 1.5rem', borderRadius: '0.5rem',
              fontWeight: 'bold', cursor: uploading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '150px', justifyContent: 'center'
            }}
          >
            {uploading ? <Loader2 className="spin" size={20} /> : <Upload size={20} />}
            {uploading ? 'Nahrávam...' : 'Nahrať'}
          </button>
        </div>
      </div>

      {/* Grid Zobrazenie */}
      {images.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
          <ImageIcon size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p>Zatiaľ žiadne úlovky. Buď prvý! 🎣</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
          {images.map((img) => (
            <div key={img.id} style={{
              position: 'relative', aspectRatio: '1', overflow: 'hidden',
              borderRadius: '0.75rem', border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-lg)'
            }}>
              {/* Detekcia či je to obrázok alebo video podľa prípony (jednoduchá) */}
              {img.url.match(/\.(mp4|webm|mov)$/i) ? (
                <video src={img.url} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <img src={img.url} alt={img.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Gallery;
