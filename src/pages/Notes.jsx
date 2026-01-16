import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Trash2, Save, Loader2, FileText } from 'lucide-react';
import '../index.css';

const Notes = () => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [newNote, setNewNote] = useState({ title: '', content: '' });

    // 1. Načítanie poznámok
    const fetchNotes = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('notes')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setNotes(data || []);
        } catch (error) {
            console.error('Error fetching notes:', error);
            alert('Chyba načítania poznámok.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotes();
    }, []);

    // 2. Pridanie poznámky
    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!newNote.title.trim() && !newNote.content.trim()) return;

        setSubmitting(true);
        try {
            const { error } = await supabase
                .from('notes')
                .insert([{ title: newNote.title, content: newNote.content }]);

            if (error) throw error;

            setNewNote({ title: '', content: '' }); // Reset formulára
            fetchNotes(); // Obnoviť zoznam
        } catch (error) {
            console.error('Error adding note:', error);
            alert('Chyba pri ukladaní poznámky.');
        } finally {
            setSubmitting(false);
        }
    };

    // 3. Zmazanie poznámky
    const handleDeleteNote = async (id) => {
        if (!window.confirm('Naozaj vymazať túto poznámku?')) return;

        try {
            const { error } = await supabase
                .from('notes')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setNotes(notes.filter(n => n.id !== id));
        } catch (error) {
            console.error('Error deleting note:', error);
            alert('Chyba pri mazaní.');
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Rybárske Poznámky</h2>

            {/* FORMULÁR NA PRIDANIE */}
            <div style={{
                background: 'var(--bg-card)', padding: '1.5rem',
                borderRadius: '1rem', marginBottom: '2rem',
                border: '1px solid var(--border)'
            }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Plus size={20} color="var(--primary)" /> Nová poznámka
                </h3>
                <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Nadpis (napr. Nedeľa na Váhu)"
                        value={newNote.title}
                        onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                        style={{
                            padding: '0.75rem', borderRadius: '0.5rem',
                            border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)',
                            color: 'var(--text-primary)', fontSize: '1rem'
                        }}
                    />
                    <textarea
                        placeholder="Tu si zapíš detaily..."
                        value={newNote.content}
                        onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                        rows="4"
                        style={{
                            padding: '0.75rem', borderRadius: '0.5rem',
                            border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)',
                            color: 'var(--text-primary)', fontSize: '1rem', resize: 'vertical'
                        }}
                    />
                    <button
                        type="submit"
                        disabled={submitting || (!newNote.title && !newNote.content)}
                        style={{
                            backgroundColor: 'var(--primary)', color: '#0f172a',
                            border: 'none', padding: '0.75rem', borderRadius: '0.5rem',
                            fontWeight: 'bold', cursor: 'pointer',
                            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem'
                        }}
                    >
                        {submitting ? <Loader2 className="spin" size={20} /> : <Save size={20} />}
                        Uložiť poznámku
                    </button>
                </form>
            </div>

            {/* ZOZNAM POZNÁMOK */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Načítavam...</div>
                ) : notes.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                        <FileText size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>Zatiaľ žiadne poznámky.</p>
                    </div>
                ) : (
                    notes.map((note) => (
                        <div key={note.id} style={{
                            background: 'var(--bg-card)', padding: '1.5rem',
                            borderRadius: '1rem', border: '1px solid var(--border)',
                            position: 'relative'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--primary)' }}>{note.title || 'Bez názvu'}</h4>
                                <button
                                    onClick={() => handleDeleteNote(note.id)}
                                    style={{
                                        background: 'transparent', border: 'none',
                                        color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem'
                                    }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                                {note.content}
                            </p>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'right' }}>
                                {new Date(note.created_at).toLocaleDateString('sk-SK')} • {new Date(note.created_at).toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    ))
                )}
            </div>
            <style>{`.spin { animation: spin 1s linear infinite; } @keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

export default Notes;
