/**
 * Seed Questions Script
 * Migrates questions from src/data/questions.js into MongoDB.
 * Usage: node scripts/seed-questions.js
 */
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const questionsData = [
  { title: "Tell me about a time you had to lead a team through a difficult project. What was the outcome?", category: "Behavioral", difficulty: "Medium", industry: "General", tags: ["leadership", "teamwork"], hint: "Use the STAR method", answer: "Use the STAR method: Describe the Situation, Task, Action, and Result. Emphasize leadership qualities." },
  { title: "Describe a situation where you had to deal with a difficult coworker.", category: "Behavioral", difficulty: "Medium", industry: "General", tags: ["conflict-resolution", "communication"], hint: "Focus on professionalism", answer: "Focus on a specific situation where you maintained professionalism and found a resolution." },
  { title: "Give an example of a time you failed at something. What did you learn?", category: "Behavioral", difficulty: "Easy", industry: "General", tags: ["self-awareness", "growth"], hint: "Choose a genuine failure", answer: "Choose a genuine failure, take ownership, and focus on lessons learned." },
  { title: "Tell me about a time you had to adapt to a major change at work.", category: "Behavioral", difficulty: "Easy", industry: "General", tags: ["adaptability", "resilience"], hint: "Show growth from the change", answer: "Describe a significant change and the steps you took to adapt positively." },
  { title: "Describe a project where you went above and beyond.", category: "Behavioral", difficulty: "Medium", industry: "General", tags: ["initiative", "dedication"], hint: "Show measurable impact", answer: "Share a specific example where you added extra value with measurable impact." },
  { title: "Tell me about a time you had to make a decision with incomplete information.", category: "Behavioral", difficulty: "Hard", industry: "General", tags: ["decision-making", "judgment"], hint: "Show comfort with ambiguity", answer: "Demonstrate comfort with ambiguity and sound judgment." },
  { title: "How do you handle multiple competing priorities?", category: "Behavioral", difficulty: "Medium", industry: "General", tags: ["time-management", "prioritization"], hint: "Mention prioritization frameworks", answer: "Explain your prioritization process and time management techniques." },
  { title: "Describe a time when you received negative feedback.", category: "Behavioral", difficulty: "Easy", industry: "General", tags: ["feedback", "growth-mindset"], hint: "Show emotional maturity", answer: "Show how you processed feedback and took concrete steps to improve." },
  { title: "Tell me about a time you mentored someone.", category: "Behavioral", difficulty: "Medium", industry: "General", tags: ["mentoring", "leadership"], hint: "Quantify the impact", answer: "Describe your mentoring approach and the mentee's growth." },
  { title: "Describe a situation where you had to convince stakeholders.", category: "Behavioral", difficulty: "Hard", industry: "General", tags: ["influence", "communication"], hint: "Build a data-driven case", answer: "Outline your persuasion strategy with data-driven approach." },
  { title: "Explain the difference between REST and GraphQL APIs.", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["api", "architecture"], hint: "Compare trade-offs", answer: "REST uses fixed endpoints; GraphQL provides flexible data fetching. Compare trade-offs." },
  { title: "How would you design a scalable notification system?", category: "Technical", difficulty: "Hard", industry: "Technology", tags: ["system-design", "scalability"], hint: "Think message queues", answer: "Use message queue architecture with workers for different channels." },
  { title: "What is your approach to writing unit tests?", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["testing", "quality"], hint: "Follow testing pyramid", answer: "Follow the testing pyramid with AAA pattern and meaningful coverage." },
  { title: "Explain microservices architecture.", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["architecture", "microservices"], hint: "Cover trade-offs", answer: "Small, independently deployable services. Cover advantages and drawbacks." },
  { title: "How would you optimize a slow database query?", category: "Technical", difficulty: "Hard", industry: "Technology", tags: ["database", "performance"], hint: "Start with EXPLAIN", answer: "Analyze execution plan, add indexes, optimize JOINs, consider caching." },
  { title: "Describe how you would implement auth in a web app.", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["security", "auth"], hint: "Cover both AuthN and AuthZ", answer: "JWT or sessions for authentication, RBAC for authorization." },
  { title: "What are the key principles of CI/CD?", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["devops", "automation"], hint: "Version control everything", answer: "Continuous integration, delivery, and deployment with automation." },
  { title: "How would you handle data consistency in a distributed system?", category: "Technical", difficulty: "Hard", industry: "Technology", tags: ["distributed-systems", "consistency"], hint: "CAP theorem", answer: "Understand CAP theorem trade-offs, use saga pattern or 2PC." },
  { title: "Explain SQL vs NoSQL databases.", category: "Technical", difficulty: "Easy", industry: "Technology", tags: ["database", "data-modeling"], hint: "Compare use cases", answer: "SQL for relational/ACID; NoSQL for flexibility and scale." },
  { title: "How would you debug a production issue?", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["debugging", "incident-response"], hint: "Systematic approach", answer: "Assess severity, check monitoring, review logs, fix/rollback, post-mortem." },
  { title: "If your team disagrees on an approach, how would you resolve it?", category: "Situational", difficulty: "Medium", industry: "General", tags: ["conflict", "decision-making"], hint: "Facilitate structured discussion", answer: "Facilitate structured discussion with objective evaluation criteria." },
  { title: "You discover a critical bug right before release. What do you do?", category: "Situational", difficulty: "Hard", industry: "Technology", tags: ["crisis-management", "priority"], hint: "Communicate immediately", answer: "Assess severity, communicate immediately, decide on delay vs hotfix." },
  { title: "A client is unhappy with the deliverable. How do you handle it?", category: "Situational", difficulty: "Medium", industry: "General", tags: ["client-management", "problem-solving"], hint: "Listen and empathize first", answer: "Listen actively, acknowledge frustration, propose concrete action plan." },
  { title: "Your manager asks you to do something you've never done before.", category: "Situational", difficulty: "Easy", industry: "General", tags: ["learning", "initiative"], hint: "Show eagerness to learn", answer: "Accept with enthusiasm, research, break into steps, ask for guidance." },
  { title: "You notice a colleague taking credit for your work.", category: "Situational", difficulty: "Medium", industry: "General", tags: ["workplace-dynamics", "communication"], hint: "Handle diplomatically", answer: "Have a private conversation, keep a paper trail, involve manager if needed." },
  { title: "Two projects, same deadline, can only complete one. What do you do?", category: "Situational", difficulty: "Medium", industry: "General", tags: ["prioritization", "communication"], hint: "Communicate transparently", answer: "Communicate the conflict, assess business impact, propose solutions." },
  { title: "Why are you interested in this position?", category: "HR", difficulty: "Easy", industry: "General", tags: ["motivation", "research"], hint: "Be company-specific", answer: "Research the company, align with your skills, state your value proposition." },
  { title: "Where do you see yourself in 5 years?", category: "HR", difficulty: "Easy", industry: "General", tags: ["career-goals", "vision"], hint: "Align with company growth", answer: "Show ambition aligned with the company's growth trajectory." },
  { title: "What is your greatest strength?", category: "HR", difficulty: "Easy", industry: "General", tags: ["self-awareness", "strengths"], hint: "Back with a specific example", answer: "Choose a genuine strength relevant to the role with a concrete example." },
  { title: "What is your greatest weakness?", category: "HR", difficulty: "Easy", industry: "General", tags: ["self-awareness", "growth"], hint: "Be honest but strategic", answer: "Choose a real weakness with specific improvement steps." },
  { title: "Why are you leaving your current job?", category: "HR", difficulty: "Medium", industry: "General", tags: ["motivation", "professionalism"], hint: "Stay positive and forward-looking", answer: "Stay positive, never badmouth employer, focus on growth opportunities." },
  { title: "Tell me about yourself.", category: "HR", difficulty: "Easy", industry: "General", tags: ["introduction", "summary"], hint: "Present-Past-Future framework", answer: "Use Present-Past-Future framework in 2-3 minutes." },
  { title: "What questions do you have for us?", category: "HR", difficulty: "Medium", industry: "General", tags: ["engagement", "research"], hint: "Prepare 3-5 thoughtful questions", answer: "Ask about role clarity, team dynamics, growth, company direction." },
  { title: "Walk me through a DCF valuation model.", category: "Technical", difficulty: "Hard", industry: "Finance", tags: ["valuation", "modeling"], hint: "Know the key assumptions", answer: "Project cash flows, calculate terminal value, determine WACC, discount to present." },
  { title: "How do you prioritize features in a product roadmap?", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["product", "prioritization"], hint: "Use RICE scoring", answer: "Use RICE scoring supplemented with qualitative input and stakeholder validation." },
  { title: "Explain supervised vs unsupervised learning.", category: "Technical", difficulty: "Medium", industry: "Technology", tags: ["ml", "algorithms"], hint: "Give examples for each", answer: "Supervised uses labeled data; unsupervised finds patterns in unlabeled data." },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const existing = await db.collection('questions').countDocuments();

    if (existing > 0) {
      console.log(`⚠️  ${existing} questions already exist. Skipping seed.`);
      console.log('   To re-seed, drop the questions collection first.');
      process.exit(0);
    }

    const result = await db.collection('questions').insertMany(
      questionsData.map(q => ({ ...q, createdAt: new Date(), updatedAt: new Date() }))
    );

    console.log(`✅ Seeded ${result.insertedCount} questions into MongoDB!`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
