'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import BlurText from '@/components/BlurText';
import ScrollReveal from '@/components/ScrollReveal';
import { Mic, Brain, BarChart3, Video, FileText, Building2, Calendar, MessageCircle, Users, Trophy, Sparkles, ArrowRight, CheckCircle, Star, Zap, Shield, Globe, Github, Twitter, Linkedin, Youtube, Mail, Heart, MapPin, Phone, ChevronRight, UserPlus } from 'lucide-react';

const features = [
  { icon: <Brain size={24} />, title: 'AI-Powered Feedback', desc: 'Get instant, comprehensive evaluation of your answers with STAR method analysis and personalized tips.', color: '#6366f1' },
  { icon: <Mic size={24} />, title: 'Voice & Audio', desc: 'Practice with speech-to-text, voice recording, filler word detection, and speaking pace analysis.', color: '#06b6d4' },
  { icon: <Video size={24} />, title: 'Video Analysis', desc: 'Record yourself and get body language, eye contact, and confidence feedback.', color: '#8b5cf6' },
  { icon: <BarChart3 size={24} />, title: 'Deep Analytics', desc: 'Track progress with performance trends, skill gaps, and readiness assessments.', color: '#10b981' },
  { icon: <FileText size={24} />, title: 'Resume Analysis', desc: 'Upload your resume to get personalized interview questions based on your experience.', color: '#f59e0b' },
  { icon: <Building2 size={24} />, title: 'Company-Specific Prep', desc: 'Prepare for specific companies with culture insights and common interview questions.', color: '#ef4444' },
  { icon: <Calendar size={24} />, title: 'Smart Scheduling', desc: 'Schedule practice sessions, set reminders, and build a consistent prep routine.', color: '#3b82f6' },
  { icon: <MessageCircle size={24} />, title: 'AI Coach Chat', desc: 'Get real-time advice from an AI interview coach with contextual guidance.', color: '#ec4899' },
  { icon: <Users size={24} />, title: 'Collaborative Practice', desc: 'Join practice rooms, do peer mock interviews, and exchange feedback.', color: '#14b8a6' },
  { icon: <Trophy size={24} />, title: 'Gamification', desc: 'Earn XP, unlock achievements, climb leaderboards, and maintain streaks.', color: '#f97316' },
  { icon: <Sparkles size={24} />, title: 'Question Bank', desc: '100+ curated questions across categories, difficulties, and industries.', color: '#a855f7' },
  { icon: <Shield size={24} />, title: 'Predictive Scoring', desc: 'AI-powered readiness assessment and interview success predictions.', color: '#0ea5e9' },
];

const stats = [
  { value: '10K+', label: 'Questions Practiced' },
  { value: '95%', label: 'User Satisfaction' },
  { value: '50+', label: 'Company Profiles' },
  { value: '3x', label: 'Better Results' },
];

const testimonials = [
  { name: 'Sarah M.', role: 'Software Engineer at Google', text: 'InterviewAI helped me land my dream job! The AI feedback pointed out weaknesses I never noticed.', avatar: 'SM' },
  { name: 'David K.', role: 'Product Manager at Meta', text: 'The STAR method analysis is incredible. My behavioral answers improved dramatically in just 2 weeks.', avatar: 'DK' },
  { name: 'Priya R.', role: 'Data Scientist at Amazon', text: 'The resume-based questions were spot-on. It felt like a real interviewer who read my entire background.', avatar: 'PR' },
];

export default function LandingPage() {
  const router = useRouter();
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const bgRef = useRef(null);
  const contentRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial(prev => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e) => {
      // Normalize mouse position to -1 to 1
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const animate = () => {
      // Smooth interpolation (lerp)
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      // Move background opposite to cursor for depth effect
      if (bgRef.current) {
        bgRef.current.style.transform = `translate(${-currentX * 20}px, ${-currentY * 15}px) scale(1.05)`;
      }
      // Move content slightly with cursor
      if (contentRef.current) {
        contentRef.current.style.transform = `translate(${currentX * 8}px, ${currentY * 6}px)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
      {/* Spline 3D Robot Background */}
      <div ref={bgRef} style={{
        position: 'fixed',
        top: '-3%',
        left: '-3%',
        width: '106%',
        height: '106%',
        zIndex: 0,
        willChange: 'transform',
        transition: 'transform 0.1s ease-out',
      }}>
        <iframe
          src="https://my.spline.design/nexbotrobotcharacterconcept-M8LTq56e2TEt5WStGh67TR38/"
          frameBorder="0"
          width="100%"
          height="100%"
          style={{ border: 'none' }}
          allow="autoplay"
        />
        {/* Overlay for text readability */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, width: '100%', height: '100%',
          background: 'linear-gradient(180deg, rgba(10,14,26,0.4) 0%, rgba(10,14,26,0.6) 50%, rgba(10,14,26,0.85) 100%)',
          pointerEvents: 'none',
        }} />
        {/* Bottom strip to hide Spline watermark */}
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, width: '100%', height: '60px',
          background: 'linear-gradient(to bottom, transparent, #0a0e1a)',
          pointerEvents: 'none', zIndex: 2,
        }} />
        {/* Bottom-right block to cover "Built with Spline" badge */}
        <div style={{
          position: 'absolute',
          bottom: 0, right: 0, width: '220px', height: '50px',
          background: '#0a0e1a',
          pointerEvents: 'none', zIndex: 3,
          borderRadius: '8px 0 0 0',
        }} />
      </div>
      <div ref={contentRef} style={{ position: 'relative', zIndex: 1, willChange: 'transform' }}>
      {/* Navigation */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(10, 14, 26, 0.8)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-color)',
        padding: '0 2rem', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={20} color="white" />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Interview<span className="text-gradient">AI</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link href="/login" className="btn btn-ghost" style={{ fontSize: '0.85rem' }}>User Login</Link>
          <Link href="/register" className="btn btn-primary" style={{ fontSize: '0.85rem' }}><UserPlus size={14} /> User Sign Up</Link>
          <Link href="/admin-login" className="btn btn-ghost" style={{ fontSize: '0.85rem', color: '#ef4444' }}>Admin Login</Link>
          <Link href="/admin-register" className="btn" style={{ fontSize: '0.85rem', background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#fff', border: 'none' }}>Admin Sign Up</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="hero-badge">
            <Sparkles size={16} />
            <span>AI-Powered Interview Practice</span>
          </div>
          <h1 className="hero-title" style={{ overflow: 'visible' }}>
            <BlurText
              text="Ace Your Next Interview with"
              delay={120}
              animateBy="words"
              direction="top"
              stepDuration={0.4}
              className="hero-blur-line"
            />
            <BlurText
              text="AI-Powered Practice"
              delay={120}
              animateBy="words"
              direction="bottom"
              stepDuration={0.4}
              className="hero-blur-gradient text-gradient"
            />
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
          >
            <p className="hero-description">
              Practice with AI feedback, voice analysis, video coaching, and 100+ curated questions.
              Build confidence and land your dream job.
            </p>
          </motion.div>

          {/* Auth Options Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.6 }}
            style={{ marginTop: '2.5rem', maxWidth: 640, margin: '2.5rem auto 0' }}
          >
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem',
            }}>
              {/* User Login */}
              <Link href="/login" style={{ textDecoration: 'none' }}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} style={{
                  padding: '1.5rem', borderRadius: 16,
                  background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)',
                  backdropFilter: 'blur(10px)', cursor: 'pointer', textAlign: 'center',
                  transition: 'border-color 0.3s, background 0.3s',
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👤</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', marginBottom: '0.25rem' }}>User Login</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sign in to your account</div>
                </motion.div>
              </Link>

              {/* User Sign Up */}
              <Link href="/register" style={{ textDecoration: 'none' }}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} style={{
                  padding: '1.5rem', borderRadius: 16,
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))', border: '1px solid rgba(99, 102, 241, 0.35)',
                  backdropFilter: 'blur(10px)', cursor: 'pointer', textAlign: 'center',
                  transition: 'border-color 0.3s, background 0.3s',
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚀</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', marginBottom: '0.25rem' }}>User Sign Up</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Create a free account</div>
                </motion.div>
              </Link>

              {/* Admin Login */}
              <Link href="/admin-login" style={{ textDecoration: 'none' }}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} style={{
                  padding: '1.5rem', borderRadius: 16,
                  background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)',
                  backdropFilter: 'blur(10px)', cursor: 'pointer', textAlign: 'center',
                  transition: 'border-color 0.3s, background 0.3s',
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛡️</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', marginBottom: '0.25rem' }}>Admin Login</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Access admin panel</div>
                </motion.div>
              </Link>

              {/* Admin Sign Up */}
              <Link href="/admin-register" style={{ textDecoration: 'none' }}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} style={{
                  padding: '1.5rem', borderRadius: 16,
                  background: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(220,38,38,0.1))', border: '1px solid rgba(239, 68, 68, 0.35)',
                  backdropFilter: 'blur(10px)', cursor: 'pointer', textAlign: 'center',
                  transition: 'border-color 0.3s, background 0.3s',
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⚡</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', marginBottom: '0.25rem' }}>Admin Sign Up</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Register as administrator</div>
                </motion.div>
              </Link>
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
              No credit card required · Free forever
            </p>
          </motion.div>

          {/* Stats */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '3rem',
            marginTop: '4rem', flexWrap: 'wrap',
          }}>
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                style={{ textAlign: 'center' }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 800 }} className="text-gradient">{stat.value}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '6rem 2rem', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <ScrollReveal
            baseOpacity={0.15}
            enableBlur={true}
            blurStrength={6}
            baseRotation={2}
            containerClassName="scroll-reveal-heading"
            textClassName="text-gradient"
          >
            Everything You Need to Succeed
          </ScrollReveal>
          <ScrollReveal
            baseOpacity={0.1}
            enableBlur={true}
            blurStrength={3}
            baseRotation={0}
            textClassName="scroll-reveal-subtitle"
          >
            14 powerful features designed to transform your interview preparation experience.
          </ScrollReveal>
        </div>
        <div className="features-grid">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className="glass-card feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="feature-icon" style={{ background: `${feature.color}20`, color: feature.color }}>
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '6rem 2rem', maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <ScrollReveal
          baseOpacity={0.15}
          enableBlur={true}
          blurStrength={6}
          baseRotation={2}
          containerClassName="scroll-reveal-heading"
          textClassName="text-gradient"
        >
          Loved by Thousands of Professionals
        </ScrollReveal>
        <div className="glass-card-accent" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '1.25rem', lineHeight: 1.8, marginBottom: '2rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
            "{testimonials[activeTestimonial].text}"
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            <div className="avatar">{testimonials[activeTestimonial].avatar}</div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 600 }}>{testimonials[activeTestimonial].name}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{testimonials[activeTestimonial].role}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                style={{
                  width: i === activeTestimonial ? 24 : 8, height: 8,
                  borderRadius: 4, border: 'none', cursor: 'pointer',
                  background: i === activeTestimonial ? 'var(--accent-primary)' : 'var(--bg-glass)',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '6rem 2rem', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card-accent"
          style={{ maxWidth: 700, margin: '0 auto', padding: '4rem' }}
        >
          <ScrollReveal
            baseOpacity={0.15}
            enableBlur={true}
            blurStrength={5}
            baseRotation={1}
            containerClassName="scroll-reveal-heading"
            textClassName="text-gradient"
          >
            Ready to Transform Your Interviews?
          </ScrollReveal>
          <ScrollReveal
            baseOpacity={0.1}
            enableBlur={true}
            blurStrength={3}
            baseRotation={0}
            textClassName="scroll-reveal-subtitle"
          >
            Join thousands of professionals who landed their dream jobs with InterviewAI.
          </ScrollReveal>
          <Link href="/register" className="btn btn-primary btn-lg" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>
            Get Started Free <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-muted)', fontSize: '0.875rem',
        background: 'rgba(10, 14, 26, 0.6)',
        backdropFilter: 'blur(20px)',
      }}>
        {/* Main Footer Content */}
        <div style={{
          maxWidth: 1280, margin: '0 auto',
          padding: '4rem 2rem 3rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '3rem',
        }}>
          {/* Brand Column */}
          <div style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Zap size={20} color="white" />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Interview<span className="text-gradient">AI</span>
              </span>
            </div>
            <p style={{ lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              AI-powered interview preparation platform that helps you practice, improve, and land your dream job with confidence.
            </p>
            {/* Social Links */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {[
                { icon: <Github size={18} />, href: '#', label: 'GitHub' },
                { icon: <Twitter size={18} />, href: '#', label: 'Twitter' },
                { icon: <Linkedin size={18} />, href: '#', label: 'LinkedIn' },
                { icon: <Youtube size={18} />, href: '#', label: 'YouTube' },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  aria-label={social.label}
                  style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-color)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--text-secondary)',
                    transition: 'all 0.2s ease',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-primary)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'var(--accent-primary)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-glass)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-color)'; }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Product Column */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: '1.25rem', fontSize: '0.95rem', letterSpacing: '0.03em' }}>Product</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'AI Mock Interviews', href: '/interview' },
                { label: 'Question Bank', href: '/questions' },
                { label: 'Resume Analysis', href: '/resume' },
                { label: 'AI Coach', href: '/ai-coach' },
                { label: 'Analytics Dashboard', href: '/analytics' },
                { label: 'Company Prep', href: '/company-prep' },
              ].map((link, i) => (
                <li key={i}>
                  <Link href={link.href} style={{
                    color: 'var(--text-secondary)', textDecoration: 'none',
                    transition: 'color 0.2s ease', display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                  }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-primary)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                  >
                    <ChevronRight size={14} style={{ opacity: 0.5 }} />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: '1.25rem', fontSize: '0.95rem', letterSpacing: '0.03em' }}>Resources</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'Interview Tips Blog', href: '#' },
                { label: 'STAR Method Guide', href: '#' },
                { label: 'Salary Negotiation', href: '#' },
                { label: 'Career Roadmaps', href: '#' },
                { label: 'API Documentation', href: '#' },
                { label: 'Help Center', href: '#' },
              ].map((link, i) => (
                <li key={i}>
                  <a href={link.href} style={{
                    color: 'var(--text-secondary)', textDecoration: 'none',
                    transition: 'color 0.2s ease', display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                  }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-primary)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                  >
                    <ChevronRight size={14} style={{ opacity: 0.5 }} />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter Column */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: '1.25rem', fontSize: '0.95rem', letterSpacing: '0.03em' }}>Stay Connected</h4>

            {/* Newsletter */}
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: 1.6 }}>Subscribe for interview tips, feature updates, and career insights.</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem' }}>
              <input
                type="email"
                placeholder="Your email"
                style={{
                  flex: 1, padding: '0.6rem 0.85rem',
                  background: 'var(--bg-glass)', border: '1px solid var(--border-color)',
                  borderRadius: 8, color: 'var(--text-primary)', fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              <button className="btn btn-primary" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                <Mail size={14} />
              </button>
            </div>

            {/* Contact Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)' }}>
                <Mail size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <span>support@interviewai.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)' }}>
                <MapPin size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <span>San Francisco, CA</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)' }}>
                <Phone size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                <span>+1 (555) 123-4567</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid var(--border-color)',
          padding: '1.5rem 2rem',
          maxWidth: 1280, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '1rem',
        }}>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
            © 2026 InterviewAI. Made with <Heart size={14} style={{ color: '#ef4444' }} /> to help you succeed.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Accessibility'].map((item, i) => (
              <a
                key={i}
                href="#"
                style={{
                  color: 'var(--text-muted)', textDecoration: 'none',
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
