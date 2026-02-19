'use client';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronLeft, ChevronRight, Star, CheckCircle, BookOpen, Shuffle, Eye, EyeOff, Brain, Lightbulb, Layers } from 'lucide-react';

const flashcardData = [
  { id: 1, front: 'What is the STAR Method?', back: 'Situation → Task → Action → Result. A structured way to answer behavioral questions with specific examples.', category: 'Methods', difficulty: 'Easy' },
  { id: 2, front: 'What is Big O Notation?', back: 'A mathematical notation describing the upper bound of an algorithm\'s time/space complexity. Common: O(1), O(log n), O(n), O(n²).', category: 'Technical', difficulty: 'Medium' },
  { id: 3, front: 'What is the CAR Method?', back: 'Challenge → Action → Result. Similar to STAR but more concise. Best for quick, punchy answers.', category: 'Methods', difficulty: 'Easy' },
  { id: 4, front: 'Difference between TCP and UDP?', back: 'TCP: Connection-oriented, reliable, ordered. UDP: Connectionless, fast, no guarantee. TCP = phone call, UDP = sending a letter.', category: 'Technical', difficulty: 'Medium' },
  { id: 5, front: 'What is the Elevator Pitch?', back: 'A 30-60 second speech summarizing who you are, what you do, and what value you bring. Structure: Hook → Background → Value → Ask.', category: 'Methods', difficulty: 'Easy' },
  { id: 6, front: 'What is REST?', back: 'Representational State Transfer. Architectural style for APIs using HTTP methods (GET, POST, PUT, DELETE) on resources identified by URLs.', category: 'Technical', difficulty: 'Medium' },
  { id: 7, front: 'What are SOLID principles?', back: 'S: Single Responsibility, O: Open/Closed, L: Liskov Substitution, I: Interface Segregation, D: Dependency Inversion.', category: 'Technical', difficulty: 'Hard' },
  { id: 8, front: 'How to answer "Tell me about yourself"?', back: 'Present → Past → Future formula. Start with current role, highlight relevant experience, then connect to why this opportunity excites you.', category: 'Strategies', difficulty: 'Easy' },
  { id: 9, front: 'What is Agile Methodology?', back: 'Iterative development approach: sprints, standups, retrospectives. Values: individuals, working software, collaboration, change response.', category: 'Technical', difficulty: 'Medium' },
  { id: 10, front: 'How to handle "What\'s your weakness?"', back: 'Pick a real weakness you\'re actively improving. Show self-awareness + concrete steps you\'re taking. Never say "I\'m a perfectionist."', category: 'Strategies', difficulty: 'Medium' },
  { id: 11, front: 'What is CI/CD?', back: 'Continuous Integration: auto-merge & test. Continuous Deployment: auto-deploy to production. Tools: Jenkins, GitHub Actions, GitLab CI.', category: 'Technical', difficulty: 'Medium' },
  { id: 12, front: 'What is System Design Interview?', back: 'Designing large-scale systems. Framework: Requirements → High-level Design → Deep Dive → Trade-offs. Practice: URL shortener, Twitter, Uber.', category: 'Strategies', difficulty: 'Hard' },
  { id: 13, front: 'What is the SOAR Method?', back: 'Situation → Obstacle → Action → Result. Like STAR but emphasizes the challenge/obstacle you faced, making your actions more impactful.', category: 'Methods', difficulty: 'Easy' },
  { id: 14, front: 'What is Microservices Architecture?', back: 'Breaking apps into small, independent services. Each handles one business function. Benefits: scalability, fault isolation, tech diversity.', category: 'Technical', difficulty: 'Hard' },
  { id: 15, front: 'How to negotiate salary?', back: 'Research market rates, delay answering first, give a range, emphasize value, consider total compensation (equity, benefits, perks).', category: 'Strategies', difficulty: 'Medium' },
  { id: 16, front: 'What is Docker?', back: 'Containerization platform. Packages app + dependencies into containers. Benefits: consistent environments, isolation, easy deployment.', category: 'Technical', difficulty: 'Medium' },
  { id: 17, front: 'How to handle stress interview questions?', back: 'Stay calm, pause before answering, don\'t take it personally. They\'re testing composure, not knowledge. Breathe, smile, answer confidently.', category: 'Strategies', difficulty: 'Hard' },
  { id: 18, front: 'What is Event-Driven Architecture?', back: 'System reacts to events (messages). Components: producers, consumers, event bus. Examples: Kafka, RabbitMQ. Great for microservices.', category: 'Technical', difficulty: 'Hard' },
];

const categories = ['All', ...new Set(flashcardData.map(f => f.category))];

export default function FlashcardsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [mastered, setMastered] = useState(new Set());
  const [shuffled, setShuffled] = useState(false);

  const filteredCards = useMemo(() => {
    let cards = selectedCategory === 'All' ? [...flashcardData] : flashcardData.filter(f => f.category === selectedCategory);
    if (shuffled) cards = cards.sort(() => Math.random() - 0.5);
    return cards;
  }, [selectedCategory, shuffled]);

  const currentCard = filteredCards[currentIndex];
  const progress = filteredCards.length > 0 ? ((currentIndex + 1) / filteredCards.length) * 100 : 0;

  const nextCard = () => { setFlipped(false); setCurrentIndex(prev => Math.min(prev + 1, filteredCards.length - 1)); };
  const prevCard = () => { setFlipped(false); setCurrentIndex(prev => Math.max(prev - 1, 0)); };
  const toggleMastered = () => {
    setMastered(prev => {
      const s = new Set(prev);
      if (s.has(currentCard?.id)) s.delete(currentCard.id); else s.add(currentCard.id);
      return s;
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📇 Flashcard Mode</h1>
        <p className="page-subtitle">Quick concept review — flip cards to test your knowledge</p>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: 'var(--space-xl)', alignItems: 'center' }}>
        {categories.map(cat => (
          <button key={cat} className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setSelectedCategory(cat); setCurrentIndex(0); setFlipped(false); }}>
            {cat}
          </button>
        ))}
        <button className="btn btn-sm btn-secondary" onClick={() => { setShuffled(!shuffled); setCurrentIndex(0); setFlipped(false); }} style={{ marginLeft: 'auto' }}>
          <Shuffle size={14} /> Shuffle
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-3" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        <div className="glass-card stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={18} color="var(--accent-primary)" />
            <div><div className="stat-value" style={{ fontSize: '1.2rem' }}>{filteredCards.length}</div><div className="stat-label">Total Cards</div></div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={18} color="var(--accent-success)" />
            <div><div className="stat-value" style={{ fontSize: '1.2rem' }}>{mastered.size}</div><div className="stat-label">Mastered</div></div>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Brain size={18} color="var(--accent-warning)" />
            <div><div className="stat-value" style={{ fontSize: '1.2rem' }}>{filteredCards.length - mastered.size}</div><div className="stat-label">To Review</div></div>
          </div>
        </div>
      </div>

      {/* Flashcard */}
      {currentCard && (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <motion.div
            className="glass-card"
            onClick={() => setFlipped(!flipped)}
            style={{ minHeight: 280, cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', perspective: 1000, position: 'relative' }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            {mastered.has(currentCard.id) && (
              <div style={{ position: 'absolute', top: 12, right: 12 }}>
                <CheckCircle size={20} color="var(--accent-success)" />
              </div>
            )}
            <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: '0.5rem' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{currentCard.category}</span>
              <span className={`badge ${currentCard.difficulty === 'Easy' ? 'badge-success' : currentCard.difficulty === 'Hard' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>{currentCard.difficulty}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={flipped ? 'back' : 'front'} initial={{ opacity: 0, rotateY: 90 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: -90 }} transition={{ duration: 0.3 }}
                style={{ padding: '2rem' }}>
                {!flipped ? (
                  <>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>Question</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.4 }}>{currentCard.front}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>Tap to reveal answer →</div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '0.7rem', color: 'var(--accent-success)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: 1 }}>Answer</div>
                    <div style={{ fontSize: '1rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>{currentCard.back}</div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-lg)' }}>
            <button className="btn btn-secondary" onClick={prevCard} disabled={currentIndex === 0}>
              <ChevronLeft size={16} /> Previous
            </button>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button className={`btn btn-sm ${mastered.has(currentCard.id) ? 'btn-success' : 'btn-secondary'}`} onClick={toggleMastered}>
                <CheckCircle size={14} /> {mastered.has(currentCard.id) ? 'Mastered' : 'Mark Mastered'}
              </button>
            </div>
            <button className="btn btn-primary" onClick={nextCard} disabled={currentIndex === filteredCards.length - 1}>
              Next <ChevronRight size={16} />
            </button>
          </div>

          {/* Progress */}
          <div style={{ marginTop: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
              <span>Card {currentIndex + 1} of {filteredCards.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
          </div>
        </div>
      )}
    </div>
  );
}
