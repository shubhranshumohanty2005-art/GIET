'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ListChecks, Plus, Trash2, Check, X, ChevronDown, ChevronUp,
  Palette, Edit2, Circle, CheckCircle
} from 'lucide-react';

const COLORS = ['#6366f1', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

export default function ChecklistPage() {
  const [checklists, setChecklists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newColor, setNewColor] = useState('#6366f1');
  const [expandedId, setExpandedId] = useState(null);
  const [newItemText, setNewItemText] = useState('');

  useEffect(() => {
    loadChecklists();
  }, []);

  async function loadChecklists() {
    try {
      const res = await fetch('/api/checklist');
      if (res.ok) {
        const data = await res.json();
        setChecklists(data.checklists || []);
      }
    } catch (err) {
      console.error('Failed to load checklists:', err);
    }
    setLoading(false);
  }

  async function createChecklist() {
    if (!newTitle.trim()) return;
    try {
      const res = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim(), color: newColor }),
      });
      if (res.ok) {
        const data = await res.json();
        setChecklists(prev => [data.checklist, ...prev]);
        setNewTitle('');
        setShowCreate(false);
      }
    } catch (err) {
      console.error('Create error:', err);
    }
  }

  async function toggleItem(checklistId, itemId) {
    try {
      const res = await fetch('/api/checklist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checklistId, action: 'toggleItem', itemId }),
      });
      if (res.ok) {
        const data = await res.json();
        setChecklists(prev => prev.map(c => c.id === checklistId ? data.checklist : c));
      }
    } catch (err) {
      console.error('Toggle error:', err);
    }
  }

  async function addItem(checklistId) {
    if (!newItemText.trim()) return;
    try {
      const res = await fetch('/api/checklist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checklistId, action: 'addItem', text: newItemText.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setChecklists(prev => prev.map(c => c.id === checklistId ? data.checklist : c));
        setNewItemText('');
      }
    } catch (err) {
      console.error('Add item error:', err);
    }
  }

  async function removeItem(checklistId, itemId) {
    try {
      const res = await fetch('/api/checklist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checklistId, action: 'removeItem', itemId }),
      });
      if (res.ok) {
        const data = await res.json();
        setChecklists(prev => prev.map(c => c.id === checklistId ? data.checklist : c));
      }
    } catch (err) {
      console.error('Remove item error:', err);
    }
  }

  async function deleteChecklist(checklistId) {
    try {
      const res = await fetch(`/api/checklist?id=${checklistId}`, { method: 'DELETE' });
      if (res.ok) {
        setChecklists(prev => prev.filter(c => c.id !== checklistId));
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="page-title">Interview Checklist</h1>
            <p className="page-subtitle">Prepare and track your interview readiness</p>
          </motion.div>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> New Checklist
          </button>
        </div>
      </div>

      {/* Create Checklist Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            className="glass-card-accent"
            style={{ marginBottom: 'var(--space-xl)' }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Create New Checklist</h3>
            <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div className="input-group" style={{ flex: 1, minWidth: 200 }}>
                <label>Title</label>
                <input
                  className="input"
                  placeholder="e.g., Google Interview Prep"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && createChecklist()}
                />
              </div>
              <div className="input-group">
                <label>Color</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setNewColor(c)}
                      style={{
                        width: 28, height: 28, borderRadius: 'var(--radius-full)', background: c,
                        border: newColor === c ? '3px solid white' : '2px solid transparent',
                        cursor: 'pointer', boxShadow: newColor === c ? `0 0 10px ${c}50` : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary" onClick={createChecklist}>Create</button>
                <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checklists */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
          <p className="text-secondary">Loading checklists...</p>
        </div>
      ) : checklists.length === 0 ? (
        <div className="glass-card-static" style={{ textAlign: 'center', padding: '3rem' }}>
          <ListChecks size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No checklists yet</h3>
          <p className="text-secondary" style={{ marginBottom: '1.5rem' }}>Create your first checklist to start tracking your interview prep!</p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Create Checklist
          </button>
        </div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 'var(--space-lg)' }}>
          {checklists.map((checklist, i) => {
            const completed = checklist.items.filter(it => it.completed).length;
            const total = checklist.items.length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            const isExpanded = expandedId === checklist.id;

            return (
              <motion.div
                key={checklist.id}
                className="glass-card-static"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{ borderTop: `3px solid ${checklist.color || '#6366f1'}` }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div
                    style={{ cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    onClick={() => setExpandedId(isExpanded ? null : checklist.id)}
                  >
                    <h3 style={{ fontWeight: 600, fontSize: '1rem' }}>{checklist.title}</h3>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{completed}/{total}</span>
                    <button
                      className="btn btn-ghost btn-icon-sm"
                      onClick={() => deleteChecklist(checklist.id)}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="progress-bar" style={{ marginBottom: '1rem', height: 6 }}>
                  <div className="progress-fill" style={{ width: `${pct}%`, background: checklist.color || 'var(--gradient-primary)' }} />
                </div>

                {/* Items */}
                <AnimatePresence>
                  {(isExpanded || total <= 5) && (
                    <motion.div
                      initial={isExpanded ? { height: 0, opacity: 0 } : {}}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {checklist.items.map(item => (
                          <div
                            key={item.id}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '0.75rem',
                              padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)',
                              background: 'var(--bg-glass)', cursor: 'pointer',
                              opacity: item.completed ? 0.6 : 1,
                            }}
                            onClick={() => toggleItem(checklist.id, item.id)}
                          >
                            {item.completed
                              ? <CheckCircle size={18} color={checklist.color || 'var(--accent-success)'} />
                              : <Circle size={18} color="var(--text-muted)" />
                            }
                            <span style={{
                              flex: 1, fontSize: '0.9rem',
                              textDecoration: item.completed ? 'line-through' : 'none',
                            }}>
                              {item.text}
                            </span>
                            <button
                              className="btn btn-ghost btn-icon-sm"
                              onClick={e => { e.stopPropagation(); removeItem(checklist.id, item.id); }}
                              style={{ color: 'var(--text-muted)', opacity: 0.5 }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}

                        {/* Add item */}
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <input
                            className="input"
                            style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
                            placeholder="Add new item..."
                            value={expandedId === checklist.id ? newItemText : ''}
                            onChange={e => setNewItemText(e.target.value)}
                            onClick={() => setExpandedId(checklist.id)}
                            onKeyDown={e => e.key === 'Enter' && addItem(checklist.id)}
                          />
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => addItem(checklist.id)}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
