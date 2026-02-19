'use client';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, Star, ChevronDown, ChevronUp, Lightbulb, MessageCircle, Users, Brain, Target, Briefcase, CheckCircle } from 'lucide-react';

const tipCategories = [
  { id: 'all', label: 'All', icon: <BookOpen size={14} /> },
  { id: 'behavioral', label: 'Behavioral', icon: <MessageCircle size={14} /> },
  { id: 'technical', label: 'Technical', icon: <Brain size={14} /> },
  { id: 'body-language', label: 'Body Language', icon: <Users size={14} /> },
  { id: 'preparation', label: 'Preparation', icon: <Target size={14} /> },
  { id: 'negotiation', label: 'Negotiation', icon: <Briefcase size={14} /> },
];

const allTips = [
  { id: 1, title: 'The 2-Minute Rule for "Tell Me About Yourself"', category: 'behavioral', importance: 'critical',
    summary: 'Structure your answer: Present → Past → Future. Keep it under 2 minutes.',
    details: `**Formula:** "I'm currently [role/status]. Previously, I [relevant experience]. I'm excited about [this role] because [connection to company]."

**Do:**
• Start with your current situation
• Highlight 2-3 relevant achievements
• End with why THIS role excites you

**Don't:**
• Recite your entire resume
• Share personal life details
• Speak for more than 2 minutes`},
  { id: 2, title: 'Master the STAR Method', category: 'behavioral', importance: 'critical',
    summary: 'The gold standard for answering behavioral questions with structure and impact.',
    details: `**S - Situation:** Set the scene (1-2 sentences)
**T - Task:** Your specific responsibility
**A - Action:** What YOU did (use "I", not "we")
**R - Result:** Quantifiable outcome

**Pro Tip:** Prepare 8-10 STAR stories that cover: leadership, conflict, failure, teamwork, innovation, pressure, customer focus, and initiative.

**Common mistake:** Spending too much time on S and T, not enough on A and R.`},
  { id: 3, title: 'Eye Contact: The 3-Second Rule', category: 'body-language', importance: 'high',
    summary: 'Maintain eye contact for 3-5 seconds, then briefly look away. Repeat naturally.',
    details: `**Virtual interviews:**
• Look at the camera, not the screen
• Position the video call window near your camera
• Practice "camera eye contact" beforehand

**In-person interviews:**
• Look at the bridge of their nose if direct eye contact is uncomfortable
• In panel interviews, address the questioner primarily, but glance at others
• Nod while listening to show engagement`},
  { id: 4, title: 'The Whiteboard Approach for Technical Questions', category: 'technical', importance: 'critical',
    summary: 'Think out loud, clarify requirements, and solve step by step.',
    details: `**Framework:**
1. **Clarify** — Ask 2-3 clarifying questions
2. **Approach** — Describe your high-level approach before coding
3. **Code** — Write clean, readable code
4. **Test** — Walk through with an example
5. **Optimize** — Discuss time/space complexity and improvements

**Pro Tips:**
• It's okay to say "Let me think about this for a moment"
• Start with a brute force solution, then optimize
• Name variables descriptively, not single letters`},
  { id: 5, title: 'Power Posing Before Your Interview', category: 'body-language', importance: 'medium',
    summary: 'Stand in a "power pose" for 2 minutes before your interview to boost confidence.',
    details: `**Science-backed:** Research shows expansive postures increase testosterone (confidence) and decrease cortisol (stress).

**How to:**
• Stand tall with hands on hips (Wonder Woman pose)
• Spread your arms wide
• Hold for 2 minutes in private before the interview

**During the interview:**
• Sit up straight, shoulders back
• Don't cross arms (signals defensiveness)
• Use open gestures when speaking
• Mirror the interviewer's body language subtly`},
  { id: 6, title: 'Research the Company Like a Pro', category: 'preparation', importance: 'critical',
    summary: 'Go beyond the "About Us" page. Know their challenges, competitors, and recent news.',
    details: `**Essential research checklist:**
✅ Company mission, values, and culture
✅ Recent news, press releases, quarterly earnings
✅ Key competitors and market position
✅ The interviewer's LinkedIn profile
✅ Glassdoor reviews (interview questions!)
✅ Recent product launches or pivots

**Use this knowledge by:**
• Referencing specific company initiatives
• Asking informed questions
• Showing genuine enthusiasm for their mission`},
  { id: 7, title: 'The Magic of Asking Great Questions', category: 'preparation', importance: 'high',
    summary: 'Always prepare 5+ thoughtful questions. This is where you interview THEM.',
    details: `**Great questions to ask:**
• "What does success look like in this role in the first 90 days?"
• "What's the biggest challenge the team is currently facing?"
• "How do you measure performance and give feedback?"
• "What's the team culture like? How do you collaborate?"
• "Where do you see this role evolving in 2-3 years?"

**Never ask:**
• "What does your company do?" (shows no research)
• "How much vacation do I get?" (save for HR/offer stage)
• "Did I get the job?" (too eager)`},
  { id: 8, title: 'Salary Negotiation: Never Go First', category: 'negotiation', importance: 'high',
    summary: 'Let them make the first offer. Then negotiate based on market research.',
    details: `**Strategy:**
1. **Deflect early questions:** "I'd like to learn more about the role first"
2. **Research:** Know the market rate (Glassdoor, Levels.fyi, Payscale)
3. **Counter with a range:** Aim 10-20% above their offer
4. **Justify:** "Based on my experience in X and market data..."
5. **Consider total comp:** Equity, signing bonus, benefits, WFH

**Sample script:** "Thank you for the offer. I'm excited about this role. Based on my research and experience, I was expecting something in the range of ₹X-₹Y. Is there flexibility to adjust?"

**Pro tip:** Always negotiate. 85% of employers expect it.`},
  { id: 9, title: 'Handle Rejection Like a Pro', category: 'preparation', importance: 'medium',
    summary: 'Every rejection is feedback. Ask for specific reasons and use them to improve.',
    details: `**After a rejection:**
• Thank them for their time
• Ask: "Is there specific feedback you can share?"
• Stay connected on LinkedIn
• Apply again in 6 months if the role reopens

**Mindset shift:**
• It's not personal — it's about fit
• Each interview makes you better
• Track patterns in rejections to identify weak areas
• Use our Weakness Tracker to analyze trends`},
  { id: 10, title: 'The 30-60-90 Day Plan Trick', category: 'preparation', importance: 'high',
    summary: 'Create an unsolicited 30-60-90 day plan to wow interviewers with your initiative.',
    details: `**Structure:**
**Days 1-30 (Learn):** Understand the team, codebase/process, key stakeholders
**Days 31-60 (Contribute):** Take ownership of small tasks, propose improvements
**Days 61-90 (Lead):** Drive initiatives, mentor, deliver measurable results

**When to present it:**
• During the final interview round
• When they ask "Why should we hire you?"
• In a follow-up thank-you email

**This works because:** It shows proactive thinking, reduces hiring risk, and demonstrates you've already started thinking about the role.`},
  { id: 11, title: 'Handling the Awkward Silence', category: 'behavioral', importance: 'medium',
    summary: 'Silence is okay. Use it to think, then structure your response.',
    details: `**It's completely acceptable to:**
• Say "That's a great question. Let me think for a moment."
• Take 5-10 seconds to organize your thoughts
• Ask for clarification if needed

**What NOT to do:**
• Ramble to fill the silence
• Say "I don't know" without attempting an answer
• Panic and rush into an unstructured response

**Pro tip:** Use the pause to mentally structure your STAR story.`},
  { id: 12, title: 'Quantify Everything', category: 'behavioral', importance: 'critical',
    summary: 'Numbers make your answers 10x more impactful. Always quantify your achievements.',
    details: `**Transform vague → powerful:**
❌ "I improved the process" → ✅ "I reduced processing time by 40%"
❌ "I led a team" → ✅ "I led a team of 8 engineers across 3 time zones"
❌ "I increased sales" → ✅ "I increased Q3 revenue by ₹2.5 Cr (18% YoY)"

**What to quantify:**
• Team size, budget, timeline
• Revenue impact, cost savings
• Performance improvements (%, time, efficiency)
• User/customer metrics`},
];

export default function InterviewTipsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [bookmarked, setBookmarked] = useState(new Set());

  const filteredTips = useMemo(() => {
    return allTips.filter(tip => {
      const matchCategory = selectedCategory === 'all' || tip.category === selectedCategory;
      const matchSearch = !searchQuery || tip.title.toLowerCase().includes(searchQuery.toLowerCase()) || tip.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const toggleBookmark = (id) => {
    setBookmarked(prev => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id); else s.add(id);
      return s;
    });
  };

  const importanceColor = (imp) => imp === 'critical' ? 'badge-danger' : imp === 'high' ? 'badge-warning' : 'badge-info';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💡 Interview Tips Library</h1>
        <p className="page-subtitle">Curated strategies, frameworks, and tips to ace your interviews</p>
      </div>

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search tips..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {tipCategories.map(cat => (
            <button key={cat.id} className={`btn btn-sm ${selectedCategory === cat.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedCategory(cat.id)}>
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-3" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        <div className="glass-card stat-card">
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>{allTips.length}</div>
          <div className="stat-label">Total Tips</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>{bookmarked.size}</div>
          <div className="stat-label">Bookmarked</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>{allTips.filter(t => t.importance === 'critical').length}</div>
          <div className="stat-label">Must-Know</div>
        </div>
      </div>

      {/* Tips List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {filteredTips.map((tip, i) => (
          <motion.div key={tip.id} className="glass-card-static" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer' }}
              onClick={() => setExpandedId(expandedId === tip.id ? null : tip.id)}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className={`badge ${importanceColor(tip.importance)}`} style={{ fontSize: '0.6rem' }}>{tip.importance}</span>
                  <span className="badge badge-info" style={{ fontSize: '0.6rem' }}>{tip.category}</span>
                </div>
                <h3 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.25rem' }}>{tip.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{tip.summary}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginLeft: '1rem' }}>
                <button className={`btn btn-sm ${bookmarked.has(tip.id) ? 'btn-warning' : 'btn-ghost'}`}
                  onClick={(e) => { e.stopPropagation(); toggleBookmark(tip.id); }} title="Bookmark">
                  <Star size={14} fill={bookmarked.has(tip.id) ? 'currentColor' : 'none'} />
                </button>
                {expandedId === tip.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </div>

            <AnimatePresence>
              {expandedId === tip.id && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                    {tip.details}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}

        {filteredTips.length === 0 && (
          <div className="glass-card-static" style={{ textAlign: 'center', padding: '3rem' }}>
            <Search size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
            <p style={{ color: 'var(--text-muted)' }}>No tips found. Try a different search or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
