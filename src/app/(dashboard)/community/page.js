'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rss, Heart, MessageCircle, Send, Trash2, Tag, Filter,
  User, Clock, Plus, X, TrendingUp
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const TAGS = ['Tips', 'Experience', 'Technical', 'Behavioral', 'Resume', 'Motivation', 'Question', 'Resources'];

export default function CommunityPage() {
  const { state } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [filterTag, setFilterTag] = useState('');
  const [posting, setPosting] = useState(false);
  const [commentTexts, setCommentTexts] = useState({});
  const [showComments, setShowComments] = useState({});

  useEffect(() => {
    loadPosts();
  }, [filterTag]);

  async function loadPosts() {
    try {
      const url = filterTag ? `/api/community?tag=${filterTag}` : '/api/community';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to load posts:', err);
    }
    setLoading(false);
  }

  async function createPost() {
    if (!content.trim() || posting) return;
    setPosting(true);
    try {
      const res = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), tags: selectedTags }),
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => [data.post, ...prev]);
        setContent('');
        setSelectedTags([]);
      }
    } catch (err) {
      console.error('Create post error:', err);
    }
    setPosting(false);
  }

  async function toggleLike(postId) {
    try {
      const res = await fetch(`/api/community/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'like' }),
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => prev.map(p => p.id === postId
          ? { ...p, likesCount: data.likesCount, liked: data.liked }
          : p
        ));
      }
    } catch (err) {
      console.error('Like error:', err);
    }
  }

  async function addComment(postId) {
    const text = commentTexts[postId]?.trim();
    if (!text) return;
    try {
      const res = await fetch(`/api/community/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'comment', text }),
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => prev.map(p => p.id === postId
          ? { ...p, comments: data.comments }
          : p
        ));
        setCommentTexts(prev => ({ ...prev, [postId]: '' }));
      }
    } catch (err) {
      console.error('Comment error:', err);
    }
  }

  async function deletePost(postId) {
    try {
      const res = await fetch(`/api/community/${postId}`, { method: 'DELETE' });
      if (res.ok) {
        setPosts(prev => prev.filter(p => p.id !== postId));
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  }

  function toggleTag(tag) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  const timeAgo = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return '';
    }
  };

  return (
    <div>
      <div className="page-header">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="page-title">Community Feed</h1>
          <p className="page-subtitle">Share tips, ask questions, and learn from fellow interviewees</p>
        </motion.div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 320px', gap: 'var(--space-xl)' }}>
        {/* Main Feed */}
        <div>
          {/* Compose */}
          <div className="glass-card-accent" style={{ marginBottom: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="avatar avatar-sm" style={{ flexShrink: 0 }}>
                {state.user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div style={{ flex: 1 }}>
                <textarea
                  className="input textarea"
                  style={{ minHeight: 80, resize: 'vertical' }}
                  placeholder="Share a tip, ask a question, or post about your experience..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                    {TAGS.slice(0, 5).map(tag => (
                      <button
                        key={tag}
                        className={`btn btn-sm ${selectedTags.includes(tag) ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                        onClick={() => toggleTag(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={createPost}
                    disabled={!content.trim() || posting}
                  >
                    <Send size={14} /> {posting ? 'Posting...' : 'Post'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Posts */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
              <p className="text-secondary">Loading feed...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="glass-card-static" style={{ textAlign: 'center', padding: '3rem' }}>
              <Rss size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No posts yet</h3>
              <p className="text-secondary">Be the first to share something with the community!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <AnimatePresence>
                {posts.map((post, i) => (
                  <motion.div
                    key={post.id}
                    className="glass-card-static"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    {/* Post Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)', flexShrink: 0 }}>
                        {post.authorName?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{post.authorName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <Clock size={11} style={{ verticalAlign: -1 }} /> {timeAgo(post.createdAt)}
                        </div>
                      </div>
                      {post.authorId === state.user?.id && (
                        <button
                          className="btn btn-ghost btn-icon-sm"
                          onClick={() => deletePost(post.id)}
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {/* Content */}
                    <p style={{ lineHeight: 1.7, marginBottom: '0.75rem', whiteSpace: 'pre-wrap' }}>{post.content}</p>

                    {/* Tags */}
                    {post.tags?.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                        {post.tags.map(tag => (
                          <span key={tag} className="tag" style={{ cursor: 'pointer' }} onClick={() => setFilterTag(tag)}>
                            <Tag size={10} /> {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: post.liked ? 'var(--accent-danger)' : 'var(--text-secondary)' }}
                        onClick={() => toggleLike(post.id)}
                      >
                        <Heart size={16} fill={post.liked ? 'var(--accent-danger)' : 'none'} />
                        {post.likesCount || 0}
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setShowComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
                      >
                        <MessageCircle size={16} /> {post.comments?.length || 0}
                      </button>
                    </div>

                    {/* Comments Section */}
                    <AnimatePresence>
                      {showComments[post.id] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}
                        >
                          {post.comments?.map(comment => (
                            <div key={comment.id} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', paddingLeft: '0.5rem', borderLeft: '2px solid var(--border-color)' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.8rem' }}>
                                  <span style={{ fontWeight: 600 }}>{comment.authorName}</span>
                                  <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{timeAgo(comment.createdAt)}</span>
                                </div>
                                <p style={{ fontSize: '0.85rem', marginTop: 2, color: 'var(--text-secondary)' }}>{comment.text}</p>
                              </div>
                            </div>
                          ))}
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                              className="input"
                              style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
                              placeholder="Write a comment..."
                              value={commentTexts[post.id] || ''}
                              onChange={e => setCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                              onKeyDown={e => e.key === 'Enter' && addComment(post.id)}
                            />
                            <button className="btn btn-sm btn-primary" onClick={() => addComment(post.id)}>
                              <Send size={12} />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          {/* Filter by Tag */}
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
            <h3 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={16} /> Filter by Topic
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <button
                className={`btn btn-sm ${!filterTag ? 'btn-primary' : 'btn-ghost'}`}
                style={{ justifyContent: 'flex-start' }}
                onClick={() => setFilterTag('')}
              >
                All Posts
              </button>
              {TAGS.map(tag => (
                <button
                  key={tag}
                  className={`btn btn-sm ${filterTag === tag ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => setFilterTag(filterTag === tag ? '' : tag)}
                >
                  <Tag size={12} /> {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Community Guidelines */}
          <div className="glass-card-static" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <h3 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.75rem' }}>📋 Community Guidelines</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <p>• Share genuine experiences and tips</p>
              <p>• Be respectful and supportive</p>
              <p>• No spam or self-promotion</p>
              <p>• Keep content interview-related</p>
              <p>• Help others by answering questions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
