'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/lib/store';
import { Users, Video, Mic, MicOff, VideoOff, MessageCircle, Crown, Clock, Plus, ArrowRight, AlertCircle, Send } from 'lucide-react';
import { useMediaDevices } from '@/lib/useMediaDevices';

const mockRooms = [
  { id: 1, name: 'Tech Interview Practice', host: 'Sarah K.', participants: 4, maxParticipants: 6, type: 'Technical', status: 'active', duration: '23 min' },
  { id: 2, name: 'Behavioral Questions Hub', host: 'Alex M.', participants: 2, maxParticipants: 4, type: 'Behavioral', status: 'active', duration: '15 min' },
  { id: 3, name: 'FAANG Prep Group', host: 'Priya S.', participants: 5, maxParticipants: 8, type: 'Mixed', status: 'active', duration: '42 min' },
  { id: 4, name: 'HR Round Practice', host: 'James L.', participants: 3, maxParticipants: 4, type: 'HR', status: 'waiting', duration: '0 min' },
  { id: 5, name: 'Case Study Discussion', host: 'Mia W.', participants: 1, maxParticipants: 6, type: 'Situational', status: 'waiting', duration: '0 min' },
];

// Color palette for participant names
const nameColors = [
  '#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6',
  '#ef4444', '#22c55e', '#3b82f6', '#f97316', '#06b6d4',
];

function getNameColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return nameColors[Math.abs(hash) % nameColors.length];
}

function formatTime(timestamp) {
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function PracticeRoomsPage() {
  const { state, dispatch } = useApp();
  const isAdmin = state.user?.role === 'admin';
  const [filter, setFilter] = useState('all');
  const [inRoom, setInRoom] = useState(null);
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);
  const lastTimestampRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [rooms, setRooms] = useState(mockRooms);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomType, setNewRoomType] = useState('Technical');
  const [newRoomMax, setNewRoomMax] = useState(4);

  const {
    videoRef, cameraActive, cameraError, startCamera, stopCamera, toggleCamera,
    isListening, micError, toggleListening, stopListening,
  } = useMediaDevices();

  const filtered = filter === 'all' ? rooms : rooms.filter(r => r.status === filter);

  const joinRoom = (room) => {
    setInRoom(room);
    setChat([]);
    setTimeout(() => startCamera(), 300);
    // Unlock social achievement
    dispatch({ type: 'UNLOCK_ACHIEVEMENT', payload: 'first-room' });
  };

  const leaveRoom = () => {
    stopCamera();
    if (isListening) stopListening();
    setInRoom(null);
    setChat([]);
    lastTimestampRef.current = null;
  };

  const createRoom = () => {
    if (!newRoomName.trim()) return;
    const userName = state.user?.name || 'You';
    const newRoom = {
      id: Date.now(),
      name: newRoomName.trim(),
      host: userName,
      participants: 1,
      maxParticipants: newRoomMax,
      type: newRoomType,
      status: 'active',
      duration: '0 min',
    };
    setRooms(prev => [newRoom, ...prev]);
    setShowCreateModal(false);
    setNewRoomName('');
    setNewRoomType('Technical');
    setNewRoomMax(4);
    // Auto-join the newly created room
    joinRoom(newRoom);
    // Unlock host achievement
    dispatch({ type: 'UNLOCK_ACHIEVEMENT', payload: 'host-room' });
  };

  // ── Polling: fetch new messages ──────────────────────────────────
  const fetchMessages = useCallback(async (roomId, isInitial = false) => {
    try {
      const afterParam = !isInitial && lastTimestampRef.current
        ? `&after=${encodeURIComponent(lastTimestampRef.current)}`
        : '';
      const res = await fetch(`/api/rooms/chat?roomId=${roomId}${afterParam}`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.messages?.length > 0) {
        if (isInitial) {
          setChat(data.messages);
        } else {
          setChat(prev => {
            const existingIds = new Set(prev.map(m => m.id));
            const newMsgs = data.messages.filter(m => !existingIds.has(m.id));
            if (newMsgs.length === 0) return prev;
            return [...prev, ...newMsgs];
          });
        }
        const latest = data.messages[data.messages.length - 1];
        lastTimestampRef.current = latest.timestamp;
      } else if (isInitial) {
        setChat([]);
      }
    } catch (err) {
      console.error('Chat poll error:', err);
    }
  }, []);

  // ── Start / stop polling when joining / leaving room ─────────────
  useEffect(() => {
    if (inRoom) {
      lastTimestampRef.current = null;
      fetchMessages(inRoom.id, true);
      pollIntervalRef.current = setInterval(() => fetchMessages(inRoom.id), 1500);
    }
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [inRoom, fetchMessages]);

  // ── Auto-scroll chat ─────────────────────────────────────────────
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chat]);

  // ── Send a message ───────────────────────────────────────────────
  const sendMessage = async () => {
    const text = chatInput.trim();
    if (!text || sending || !inRoom) return;

    setChatInput('');
    setSending(true);

    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      userId: state.user?.id || 'you',
      userName: state.user?.name || 'You',
      text,
      timestamp: new Date().toISOString(),
      pending: true,
    };
    setChat(prev => [...prev, optimisticMsg]);

    try {
      const res = await fetch('/api/rooms/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: inRoom.id, text }),
      });
      if (res.ok) {
        const data = await res.json();
        setChat(prev => prev.map(m => m.id === optimisticMsg.id ? { ...data.message, pending: false } : m));
        lastTimestampRef.current = data.message.timestamp;
      } else {
        setChat(prev => prev.filter(m => m.id !== optimisticMsg.id));
      }
    } catch {
      setChat(prev => prev.filter(m => m.id !== optimisticMsg.id));
    }

    setSending(false);
  };

  const handleChatKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── In-Room View ─────────────────────────────────────────────────
  if (inRoom) {
    const currentUserId = state.user?.id || 'you';

    return (
      <div suppressHydrationWarning style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h2 className="heading-5">{inRoom.name}</h2>
            <span className="badge badge-primary">{inRoom.type}</span>
            <span className="badge badge-success" style={{ animation: 'pulse 2s infinite' }}>● Live</span>
          </div>
          <button className="btn btn-danger btn-sm" onClick={leaveRoom}>Leave Room</button>
        </div>

        {(micError || cameraError) && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} color="var(--accent-danger)" />
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-danger)' }}>{micError || cameraError}</span>
          </div>
        )}

        <div className="grid" style={{ gridTemplateColumns: '1fr 300px', gap: 'var(--space-lg)', flex: 1, overflow: 'hidden' }}>
          {/* Video Grid */}
          <div className="glass-card-static" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gridAutoRows: 'max-content', gap: '1rem', alignContent: 'start', overflowY: 'auto', paddingRight: '0.5rem' }}>
            {[...Array(Math.min(inRoom.participants + 1, 8))].map((_, i) => (
              <div key={i} className="video-tile" style={{ 
                aspectRatio: '16/9', 
                background: 'var(--bg-tertiary)', 
                borderRadius: 'var(--radius-lg)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                position: 'relative', 
                overflow: 'hidden',
                border: '1px solid var(--border-color)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
              }}>
                {i === 0 ? (
                  cameraActive ? (
                    <video ref={videoRef} autoPlay playsInline muted className="video-feed" style={{ transform: 'scaleX(-1)' }} />
                  ) : (
                    <div className="avatar" style={{ 
                      width: 80, height: 80, fontSize: '1.75rem', fontWeight: 700,
                      background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                      boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)'
                    }}>You</div>
                  )
                ) : (
                  <div className="avatar" style={{ 
                    width: 80, height: 80, fontSize: '1.75rem', fontWeight: 700,
                    background: `linear-gradient(135deg, ${['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899'][i % 4]}, ${['#2563eb', '#0891b2', '#7c3aed', '#db2777'][i % 4]})`,
                    boxShadow: '0 0 20px rgba(255, 255, 255, 0.1)'
                  }}>P{i}</div>
                )}
                
                {/* Name Label */}
                <div style={{ 
                  position: 'absolute', bottom: 12, left: 12, 
                  padding: '6px 12px', 
                  background: 'rgba(0, 0, 0, 0.6)', 
                  backdropFilter: 'blur(4px)',
                  borderRadius: '6px', 
                  fontSize: '0.85rem', 
                  fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: '6px',
                  color: 'white',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  {i === 0 ? 'You' : `Participant ${i}`}
                  {i === 0 && isListening && <Mic size={12} className="text-danger" />}
                  {i === 0 && !cameraActive && <VideoOff size={12} className="text-secondary" />}
                </div>

                {/* Status Icons */}
                {i === 0 && <div style={{ position: 'absolute', top: 12, right: 12 }}><Crown size={18} color="#f59e0b" weight="fill" /></div>}
                {i === 0 && isListening && (
                  <div style={{ 
                    position: 'absolute', top: 12, left: 12, 
                    width: 12, height: 12, 
                    borderRadius: '50%', 
                    background: '#ef4444', 
                    boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.3)',
                    animation: 'pulse 1.5s infinite' 
                  }} />
                )}
              </div>
            ))}
          </div>

          {/* Live Chat Panel */}
          <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MessageCircle size={16} color="var(--accent-primary)" />
              <h4 style={{ fontWeight: 600, fontSize: '0.9rem', margin: 0 }}>Live Chat</h4>
              <div style={{
                width: 8, height: 8, borderRadius: '50%', background: '#22c55e',
                animation: 'pulse 2s infinite', marginLeft: 'auto',
              }} />
            </div>

            {/* Messages */}
            <div
              ref={chatContainerRef}
              style={{
                flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
                gap: '0.5rem', marginBottom: '0.75rem', paddingRight: '0.25rem',
              }}
            >
              {chat.length === 0 ? (
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', height: '100%', opacity: 0.4, textAlign: 'center',
                  fontSize: '0.82rem', padding: '1rem',
                }}>
                  <MessageCircle size={28} style={{ marginBottom: '0.5rem' }} />
                  <p>No messages yet.</p>
                  <p>Say hello to your fellow participants!</p>
                </div>
              ) : (
                chat.map((m) => {
                  const isYou = m.userId === currentUserId;
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: m.pending ? 0.6 : 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ fontSize: '0.82rem' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.1rem' }}>
                        <span style={{
                          fontWeight: 700,
                          color: isYou ? 'var(--accent-success)' : getNameColor(m.userName),
                          fontSize: '0.78rem',
                        }}>
                          {isYou ? 'You' : m.userName}
                        </span>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                          {formatTime(m.timestamp)}
                        </span>
                      </div>
                      <span style={{ color: 'var(--text-secondary)', lineHeight: 1.5, wordBreak: 'break-word' }}>
                        {m.text}
                      </span>
                    </motion.div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
              <input
                className="input"
                style={{ height: 36, fontSize: '0.82rem', flex: 1 }}
                placeholder="Type a message…"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleChatKeyDown}
                maxLength={500}
              />
              <button
                className="btn btn-primary btn-sm"
                style={{ height: 36, width: 36, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={sendMessage}
                disabled={!chatInput.trim() || sending}
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: 'var(--space-lg)', flexShrink: 0 }}>
          <button
            className={`btn ${!isListening ? 'btn-secondary' : 'btn-danger'} btn-icon`}
            onClick={toggleListening}
            style={{ width: 48, height: 48 }}
            title={isListening ? 'Mute microphone' : 'Unmute microphone'}
          >
            {!isListening ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
          <button
            className={`btn ${cameraActive ? 'btn-secondary' : 'btn-danger'} btn-icon`}
            onClick={toggleCamera}
            style={{ width: 48, height: 48 }}
            title={cameraActive ? 'Turn off camera' : 'Turn on camera'}
          >
            {cameraActive ? <Video size={20} /> : <VideoOff size={20} />}
          </button>
        </div>
      </div>
    );
  }

  // ── Room List View ───────────────────────────────────────────────
  return (
    <div suppressHydrationWarning>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">Practice Rooms</h1>
            <p className="page-subtitle">Join peer-to-peer mock interview sessions</p>
          </div>
          {isAdmin && <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}><Plus size={18} /> Create Room</button>}
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 'var(--space-xl)' }}>
        {[['all', 'All Rooms'], ['active', 'Active'], ['waiting', 'Waiting']].map(([val, label]) => (
          <button key={val} className={`tab ${filter === val ? 'active' : ''}`} onClick={() => setFilter(val)}>{label}</button>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-lg)' }}>
        {filtered.map((room, i) => (
          <motion.div key={room.id} className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 600 }}>{room.name}</h3>
              <span className={`badge ${room.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                {room.status === 'active' ? '● Live' : '⏳ Waiting'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span><Crown size={14} /> {room.host}</span>
              <span><Users size={14} /> {room.participants}/{room.maxParticipants}</span>
              <span><Clock size={14} /> {room.duration}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-primary">{room.type}</span>
              <button className="btn btn-primary btn-sm" onClick={() => joinRoom(room)} disabled={room.participants >= room.maxParticipants}>
                Join Room <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 300 }}
            onClick={() => setShowCreateModal(false)}
          />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 420, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xl)', padding: '2rem', zIndex: 301,
            boxShadow: 'var(--shadow-lg)',
          }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem' }}>Create Practice Room</h3>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Room Name</label>
              <input
                className="input"
                placeholder="e.g. Frontend Interview Prep"
                value={newRoomName}
                onChange={e => setNewRoomName(e.target.value)}
                maxLength={60}
                autoFocus
                onKeyDown={e => e.key === 'Enter' && createRoom()}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Interview Type</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['Technical', 'Behavioral', 'HR', 'Situational', 'Mixed'].map(t => (
                  <button
                    key={t}
                    className={`btn btn-sm ${newRoomType === t ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setNewRoomType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}>Max Participants</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[2, 4, 6, 8].map(n => (
                  <button
                    key={n}
                    className={`btn btn-sm ${newRoomMax === n ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setNewRoomMax(n)}
                    style={{ minWidth: 44 }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createRoom} disabled={!newRoomName.trim()}>Create & Join</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
