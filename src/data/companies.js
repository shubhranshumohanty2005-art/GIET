// Company data for interview preparation
export const companies = [
  {
    id: 'google',
    name: 'Google',
    logo: '🔍',
    industry: 'Technology',
    culture: 'Innovation-focused, data-driven, collaborative',
    values: ['Innovation', 'Collaboration', 'User Focus', 'Integrity', 'Inclusion'],
    interviewStyle: 'Structured interviews with behavioral and technical rounds. Focus on problem-solving, coding, and Googleyness.',
    rounds: ['Phone Screen', 'Technical Interview (x2)', 'Behavioral Interview', 'Team Match'],
    tips: ['Practice coding on a whiteboard', 'Prepare STAR method answers', 'Research Google products you use', 'Show curiosity and passion for technology'],
    commonQuestions: [
      {
        question: 'Why Google?',
        answer: 'Connect Google\'s mission ("organize the world\'s information") to your personal values. Mention specific products you\'re passionate about, recent innovations (AI/ML breakthroughs, sustainability efforts), and how the role aligns with your career goals. Show you\'ve researched the team and projects. Example: "I\'m drawn to Google\'s commitment to making information universally accessible. Having used Google Cloud to scale my previous company\'s infrastructure, I experienced firsthand how your tools empower developers."'
      },
      {
        question: 'Tell me about a challenging project',
        answer: 'Use STAR method with emphasis on technical complexity and collaboration. Describe a project with significant constraints (tight deadline, ambiguous requirements, legacy system). Highlight: how you broke down the problem, collaborated across teams, made data-driven decisions, and measured success. Google values quantifiable impact — include metrics like performance improvements, user growth, or cost savings. Show "Googleyness": intellectual humility, comfort with ambiguity, and bias toward action.'
      },
      {
        question: 'Design a system for...',
        answer: 'Follow a structured approach: (1) Clarify requirements — ask about scale, users, constraints, (2) High-level design — draw major components and data flow, (3) Deep dive into key components — database schema, API design, caching strategy, (4) Address scalability — horizontal scaling, load balancing, CDN, (5) Discuss trade-offs — consistency vs. availability, cost vs. performance. Google expects you to think at scale (billions of users). Mention Google-relevant technologies where appropriate (BigTable, Spanner, Pub/Sub) but focus on concepts over specific tools.'
      },
      {
        question: 'How would you improve Google Maps?',
        answer: 'Structure your answer as a product case: (1) Identify user segments and their pain points (commuters, travelers, businesses), (2) Propose 2-3 specific improvements with rationale — e.g., "Real-time crowd density for public transit to help commuters avoid packed trains," (3) Prioritize using impact vs. effort framework, (4) Define success metrics (user engagement, satisfaction scores, adoption rate), (5) Consider technical feasibility and data requirements. Show you think about accessibility, privacy implications, and global scale.'
      },
    ],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    logo: '📦',
    industry: 'Technology',
    culture: 'Customer-obsessed, ownership-driven, bias for action',
    values: ['Customer Obsession', 'Ownership', 'Invent & Simplify', 'Learn & Be Curious', 'Hire & Develop the Best'],
    interviewStyle: 'Leadership Principles-based interviews. Each interviewer assesses 2-3 principles with behavioral questions.',
    rounds: ['Online Assessment', 'Phone Screen', 'Loop Interview (4-5 rounds)', 'Bar Raiser'],
    tips: ['Master the 16 Leadership Principles', 'Use STAR method for every answer', 'Quantify your achievements', 'Prepare examples for each LP'],
    commonQuestions: [
      {
        question: 'Tell me about a time you disagreed with your manager',
        answer: 'Maps to "Have Backbone; Disagree and Commit." Describe a specific disagreement where you had data or conviction. Show: (1) You respectfully challenged with evidence, not emotion, (2) You listened to their perspective, (3) Once a decision was made, you committed fully regardless of outcome. Example: "I disagreed with my manager\'s choice of vendor based on my analysis of total cost of ownership. I presented my data, we discussed trade-offs, and ultimately went with my recommendation, saving $200K annually. If they had decided differently, I would have committed and made it work."'
      },
      {
        question: 'Describe when you took ownership',
        answer: 'Maps to "Ownership" LP — "Leaders never say \'that\'s not my job.\'" Share a story where you went beyond your role boundaries. Key elements: (1) You identified a problem others overlooked or avoided, (2) You took initiative without being asked, (3) You saw it through to completion, (4) The impact was significant. Example: "I noticed our customer onboarding had a 40% drop-off rate. Though it wasn\'t my team\'s responsibility, I analyzed the funnel, identified three friction points, proposed solutions to the product team, and helped implement them — reducing drop-off to 15%."'
      },
      {
        question: 'How did you handle ambiguity?',
        answer: 'Maps to "Bias for Action" and "Learn & Be Curious." Amazon values progress over perfection. Structure: (1) Describe the ambiguous situation — unclear requirements, shifting priorities, or incomplete data, (2) Show how you gathered available information quickly, (3) Made a reversible decision and moved forward, (4) Iterated based on results. Emphasize that many decisions are "two-way doors" (reversible) and shouldn\'t be overthought. Include the outcome and what you learned. Amazon wants people who act decisively even with 70% of the information.'
      },
    ],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logo: '🪟',
    industry: 'Technology',
    culture: 'Growth mindset, inclusive, mission-driven',
    values: ['Growth Mindset', 'Diversity & Inclusion', 'Customer Obsession', 'One Microsoft', 'Making a Difference'],
    interviewStyle: 'Mix of technical and behavioral. Focus on growth mindset, collaboration, and customer impact.',
    rounds: ['recruiter call', 'Technical Phone Screen', 'Virtual Interview Day (4-5 rounds)'],
    tips: ['Emphasize growth mindset examples', 'Know Microsoft products', 'Prepare system design for senior roles', 'Show collaborative spirit'],
    commonQuestions: [
      {
        question: 'What does growth mindset mean to you?',
        answer: 'Reference Satya Nadella\'s transformation of Microsoft\'s culture. Growth mindset (from Carol Dweck) means believing abilities can be developed through dedication and learning, not that they\'re fixed. Give a personal example: "To me, growth mindset means embracing challenges as learning opportunities. When I struggled with distributed systems, instead of avoiding those projects, I took an online course, found a mentor, and volunteered for a microservices migration. I went from novice to leading the architecture within 8 months." Show you value learning from failure, seeking feedback, and helping others grow.'
      },
      {
        question: 'Design a feature for Teams',
        answer: 'Think about Microsoft Teams\' core value — collaborative productivity. Structure: (1) Identify a user pain point through research (e.g., "Meeting fatigue — users have back-to-back meetings with no prep time"), (2) Propose a solution: "Smart Meeting Prep — auto-generates a 2-minute briefing with agenda, relevant files, and action items from the last meeting," (3) Define the user journey and key interactions, (4) Discuss technical implementation: Integration with Outlook calendar, OneDrive, meeting transcripts, and Copilot AI, (5) Success metrics: prep time reduction, meeting effectiveness ratings, feature adoption. Show understanding of the Microsoft ecosystem.'
      },
      {
        question: 'Tell me about a time you learned from failure',
        answer: 'This directly tests growth mindset. Be vulnerable and genuine. Structure: (1) Describe the failure honestly — take personal responsibility, don\'t deflect, (2) Share what specifically went wrong and why, (3) Detail the concrete lessons learned, (4) Show how you applied those lessons to achieve a better outcome later. Example: "I launched a feature without adequate user research. Usage was 10% of projections. I learned to always validate assumptions with user interviews first. For my next feature, I ran 15 user interviews before development, and we hit 3x our adoption target." Microsoft values self-awareness and continuous improvement.'
      },
    ],
  },
  {
    id: 'meta',
    name: 'Meta',
    logo: '🔵',
    industry: 'Technology',
    culture: 'Move fast, bold, open, focused on impact',
    values: ['Move Fast', 'Be Bold', 'Be Open', 'Build Social Value', 'Focus on Long-Term Impact'],
    interviewStyle: 'Technical-heavy with coding and system design. Behavioral questions focus on impact and collaboration.',
    rounds: ['Initial Screen', 'Technical Phone Interview', 'Onsite (4-5 rounds)', 'Hiring Committee'],
    tips: ['Practice coding in real-time', 'Focus on clean code and edge cases', 'Build and scale system design skills', 'Show passion for connecting people'],
    commonQuestions: [
      {
        question: 'Tell me about your most impactful project',
        answer: 'Meta values massive-scale impact. Choose a project where you: (1) Define "impact" with metrics — users affected, revenue generated, efficiency gained, (2) Show you identified the high-impact opportunity proactively, (3) Moved fast — emphasize velocity and iteration, (4) Made bold decisions under uncertainty, (5) Delivered measurable results. Example: "I redesigned our recommendation algorithm, improving click-through rate by 35% across 10M daily users. I identified the opportunity through A/B test analysis, proposed a bold architecture change, and shipped the MVP in 3 weeks with iterative improvements." Quantify everything.'
      },
      {
        question: 'Design Facebook News Feed',
        answer: 'Classic Meta system design question. Cover: (1) Requirements: billions of users, personalized feed, real-time updates, multimedia content, (2) High-level: Feed generation service, ranking service, content store, social graph, (3) Feed ranking: ML-based scoring (engagement prediction, relevance, recency, diversity), (4) Data storage: Posts in distributed database (sharded by user), social graph in graph database, media in object storage + CDN, (5) Scalability: Fan-out on write vs. fan-out on read (hybrid approach for celebrities vs. regular users), caching layers, (6) Real-time: WebSocket connections for live updates, push notifications. Discuss privacy controls and content integrity.'
      },
      {
        question: 'How do you measure success?',
        answer: 'Show you think about metrics holistically and at scale. Framework: (1) Define north star metric aligned with business goals, (2) Break into input metrics you can directly influence, (3) Include guardrail metrics to prevent negative side effects, (4) Use both quantitative (engagement, retention, revenue) and qualitative (user satisfaction, NPS) measures, (5) Set up A/B tests for causal attribution. Example: "For a messaging feature, success = DAU growth (north star), measured through message send rate (input), while monitoring notification opt-out rate (guardrail). I always ask: are we improving the metric sustainably, not just gaming it?"'
      },
    ],
  },
  {
    id: 'apple',
    name: 'Apple',
    logo: '🍎',
    industry: 'Technology',
    culture: 'Innovation, design excellence, secrecy, quality-driven',
    values: ['Innovation', 'Quality', 'Simplicity', 'Privacy', 'Environmental Responsibility'],
    interviewStyle: 'Focus on creativity, attention to detail, and passion for Apple products. Highly secretive process.',
    rounds: ['recruiter Call', 'Phone Interview', 'Panel Interview', 'Executive Interview'],
    tips: ['Know Apple products deeply', 'Discuss design thinking', 'Show attention to detail', 'Demonstrate passion for quality'],
    commonQuestions: [
      {
        question: 'What is your favorite Apple product and why?',
        answer: 'Be genuine and specific — Apple interviewers can spot inauthenticity. Go beyond surface-level praise. Structure: (1) Name the product, (2) Describe the specific experience that made it stand out, (3) Analyze the design decisions that make it excellent, (4) Connect it to Apple\'s values. Example: "My favorite is the Apple Watch. The haptic feedback for notifications is so subtle yet precise that it feels natural — you don\'t get the anxiety of a phone buzz. The health features literally saved my father\'s life when it detected an irregular heartbeat. It embodies Apple\'s philosophy of technology that serves people, not the other way around."'
      },
      {
        question: 'How would you improve Siri?',
        answer: 'Show product thinking aligned with Apple\'s values: (1) Identify specific pain points through personal experience (context retention, multi-step tasks, third-party integration), (2) Propose improvements: "Enable conversational context — Siri should remember the previous 5 interactions so you can say \'remind me about that\' without restating everything," (3) Address Apple\'s privacy principles: "All conversation context should be processed on-device using Apple Silicon\'s Neural Engine, never sent to the cloud," (4) Define success metrics: task completion rate, user retention, query error reduction, (5) Consider the ecosystem: how improvements work across iPhone, HomePod, CarPlay, and Watch.'
      },
      {
        question: 'Tell me about a product you designed',
        answer: 'Apple values design excellence and attention to detail. Structure: (1) Problem definition — user research, pain point identification, (2) Design process — sketching, prototyping, iteration, user testing, (3) Key design decisions — explain WHY, not just what (e.g., "I chose a bottom navigation pattern because our analytics showed 78% of users held their phone one-handed"), (4) Attention to micro-interactions — animations, haptics, loading states, error handling, (5) Results — user satisfaction metrics, adoption rates, retention. Show obsession with quality: "I spent two days fine-tuning the transition animation to feel natural because that 300ms of polish is what separates good from great."'
      },
    ],
  },
  {
    id: 'jpmorgan',
    name: 'JPMorgan Chase',
    logo: '🏦',
    industry: 'Finance',
    culture: 'Performance-driven, ethical, diverse, technology-forward',
    values: ['Integrity', 'Client Focus', 'Excellence', 'Diversity', 'Innovation'],
    interviewStyle: 'Technical questions for quant roles, case studies for strategy, behavioral for all positions.',
    rounds: ['HireVue Video Interview', 'Super Day (3-4 rounds)', 'Final Round'],
    tips: ['Study financial markets', 'Practice mental math', 'Know recent deals', 'Prepare for brainteasers'],
    commonQuestions: [
      {
        question: 'Walk me through a DCF',
        answer: 'Demonstrate technical competence step by step: (1) Project free cash flows (FCF) for 5-10 years — Revenue growth → EBITDA → EBIT → NOPAT → add back D&A → subtract CapEx → adjust working capital, (2) Calculate terminal value using Gordon Growth Model (FCF × (1+g))/(WACC-g) or exit multiple method, (3) Determine WACC — cost of equity (CAPM: Rf + β(Rm-Rf)) and after-tax cost of debt, weighted by capital structure, (4) Discount all cash flows to present value, (5) Sum PV of projected FCFs + PV of terminal value = Enterprise Value, (6) Subtract net debt, add cash = Equity Value, (7) Divide by shares outstanding = implied share price. Always mention sensitivity analysis on key assumptions.'
      },
      {
        question: 'Why investment banking?',
        answer: 'Show genuine motivation beyond money: (1) Intellectual challenge — "I thrive on analyzing complex business situations and finding creative solutions for clients," (2) Learning velocity — "IB offers unparalleled exposure to industries, deal structures, and senior executives in a compressed timeframe," (3) Impact — "Helping companies raise capital, execute mergers, or restructure delivers tangible impact on businesses and economies," (4) Connect to your background — mention relevant coursework, internships, or experiences that sparked your interest, (5) Why JPMorgan specifically — reference deal flow, training program, culture, or specific bankers you\'ve spoken with. Be specific, not generic.'
      },
      {
        question: 'Tell me about a recent M&A deal',
        answer: 'Choose a high-profile, recent deal and analyze it comprehensively: (1) Acquirer and target — who they are, their industries, (2) Deal structure — cash, stock, or combination, premium paid, (3) Strategic rationale — synergies (cost vs. revenue), market expansion, talent acquisition, vertical integration, (4) Valuation — at what multiple? Was it fair? Compare to precedent transactions, (5) Financing — how was it funded? Impact on acquirer\'s balance sheet, (6) Your opinion — do you think the deal creates value? What are the risks (integration challenges, regulatory hurdles, cultural fit)? Stay current — read WSJ, Financial Times, and Dealogic regularly.'
      },
    ],
  },
  {
    id: 'mckinsey',
    name: 'McKinsey & Company',
    logo: '📊',
    industry: 'Consulting',
    culture: 'Collaborative, rigorous, client-impact focused',
    values: ['Client Impact', 'Knowledge Leadership', 'Professional Growth', 'Diversity'],
    interviewStyle: 'Case interviews combined with PEI (Personal Experience Interview). Highly structured.',
    rounds: ['Problem Solving Test', 'First Round (2 cases)', 'Final Round (2 cases + Partner)'],
    tips: ['Practice case frameworks', 'Master mental math', 'Use structured communication', 'Prepare PEI stories'],
    commonQuestions: [
      {
        question: 'Estimate the market size for...',
        answer: 'Use a top-down or bottom-up approach with clear assumptions: Example — "Estimate the US market for electric scooter rentals." Bottom-up: (1) Target cities with suitable infrastructure: ~50 major US cities, (2) Average scooters per city: 5,000, (3) Rides per scooter per day: 4, (4) Revenue per ride: $5, (5) Operating days per year: 300 (weather), (6) Calculation: 50 × 5,000 × 4 × $5 × 300 = $1.5B. Always: state assumptions clearly, sanity-check your answer against known data, show sensitivity to key assumptions, and present a range rather than a single number.'
      },
      {
        question: 'How would you turn around a company?',
        answer: 'Use a structured framework: (1) Diagnose — Is it a revenue problem, cost problem, or both? Analyze P&L trends, market position, competitive dynamics, (2) Quick wins (0-6 months) — Reduce discretionary spending, renegotiate supplier contracts, focus on profitable customer segments, improve pricing, (3) Strategic initiatives (6-18 months) — Product/market repositioning, operational efficiency programs, organizational restructuring, talent upgrades, (4) Sustainable growth (18+ months) — Innovation pipeline, market expansion, M&A, digital transformation. Always ask clarifying questions about the industry, company size, and specific symptoms before diving into recommendations.'
      },
      {
        question: 'Tell me about leading a team through change',
        answer: 'This is a PEI (Personal Experience Interview) question testing leadership. McKinsey uses a specific framework: (1) Situation — concise context (2-3 sentences), (2) Complication — what made it challenging? (resistance, tight timeline, conflicting stakeholders), (3) Resolution — YOUR specific actions (not the team\'s), broken into 3-4 concrete steps, (4) Impact — quantified results. Example: "I led a team of 8 through a technology migration that 60% of the team initially opposed. I held one-on-ones to understand concerns, created a phased rollout plan to reduce risk, identified two champions within the resistant group, and delivered weekly progress demos. We completed migration 2 weeks early with zero downtime and team satisfaction improved by 25 points."'
      },
    ],
  },
  {
    id: 'deloitte',
    name: 'Deloitte',
    logo: '🔷',
    industry: 'Consulting',
    culture: 'Purpose-driven, inclusive, collaborative, innovation',
    values: ['Integrity', 'Value to Clients', 'Commitment to People', 'Strength from Diversity', 'Collaboration'],
    interviewStyle: 'Case-based for consulting, technical for tech roles, behavioral for all. Group exercises possible.',
    rounds: ['Online Test', 'First Round Interview', 'Assessment Center', 'Partner Interview'],
    tips: ['Know Deloitte service lines', 'Practice case interviews', 'Show leadership examples', 'Demonstrate business acumen'],
    commonQuestions: [
      {
        question: 'Why consulting?',
        answer: 'Show genuine motivation for the consulting lifestyle and impact: (1) Variety — "I thrive on solving different problems across industries. Consulting offers exposure to diverse business challenges within months, not years," (2) Impact — "I want to work on problems that shape entire organizations, from strategy to execution," (3) Learning — "The steep learning curve and mentorship from experienced partners accelerates professional development faster than any other career path," (4) Why Deloitte specifically — mention their specific strengths (technology consulting, audit & assurance, human capital), any Deloitte professionals you\'ve met, or their commitment to social impact. Don\'t just say "I want to solve problems" — everyone says that.'
      },
      {
        question: 'Walk me through a process improvement',
        answer: 'Use a structured approach that shows consulting rigor: (1) Current state analysis — map the existing process, identify bottlenecks and waste using lean principles, (2) Data gathering — interview stakeholders, analyze cycle times, measure error rates, (3) Root cause analysis — use 5 Whys or Ishikawa diagram, (4) Solution design — propose changes with expected impact, prioritize by feasibility and ROI, (5) Implementation — pilot with a small team, measure results, iterate, (6) Scale and sustain — roll out with training, create SOPs, establish KPIs for ongoing monitoring. Example: "I mapped our client onboarding process, identified that manual data entry caused 3-day delays, automated it with an intake form integration, reducing onboarding time from 7 days to 2 days and errors by 90%."'
      },
      {
        question: 'How would you handle a difficult client?',
        answer: 'Show client management maturity: (1) Listen first — understand their specific frustration without being defensive, separate emotion from substance, (2) Acknowledge — validate their concerns genuinely, (3) Diagnose — is it a communication gap, expectation misalignment, or delivery issue? (4) Address root cause: if expectations were unclear, realign on scope and deliverables with documentation; if delivery fell short, own it and present a remediation plan, (5) Prevent recurrence — implement regular check-ins, milestone reviews, and feedback loops, (6) Escalate appropriately — involve your partner/senior manager if needed. Example: "A client was frustrated with our report format. Instead of defending our approach, I asked them to show me what \'great\' looked like, restructured the next deliverable accordingly, and they became our biggest advocate for the next engagement."'
      },
    ],
  },
];

export const companyIndustries = ['Technology', 'Finance', 'Consulting', 'Healthcare', 'Retail'];
