/**
 * Seed Companies Script
 * Migrates company profiles into MongoDB.
 * Usage: node scripts/seed-companies.js
 */
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const companiesData = [
  {
    name: 'Google', logo: '🔵', color: '#4285f4',
    rounds: ['Phone Screen', 'Technical (x2)', 'System Design', 'Behavioral'],
    difficulty: 'Hard',
    interviewStyle: 'Structured, algorithm-heavy, culture-focused',
    culture: 'Innovation-driven, collaborative, data-oriented',
    techStack: ['Python', 'Java', 'Go', 'C++', 'Kubernetes', 'TensorFlow'],
    sampleQuestions: [
      'Design a web crawler that can scale to billions of pages.',
      'Tell me about a time you had to make a decision with incomplete information.',
      'How would you improve Google Maps?',
      'Implement an LRU cache with O(1) operations.',
    ],
  },
  {
    name: 'Amazon', logo: '🟠', color: '#ff9900',
    rounds: ['Online Assessment', 'Phone Screen', 'Loop (4-5 rounds)', 'Bar Raiser'],
    difficulty: 'Hard',
    interviewStyle: 'Leadership Principles-driven, behavioral-heavy',
    culture: 'Customer-obsessed, frugal, ownership-focused',
    techStack: ['Java', 'Python', 'AWS', 'DynamoDB', 'Lambda'],
    sampleQuestions: [
      'Tell me about a time you went above and beyond for a customer.',
      'Describe a time you had to make a decision without your manager.',
      'How do you handle conflicting priorities?',
      'Design an order processing system for Amazon.',
    ],
  },
  {
    name: 'Microsoft', logo: '🟦', color: '#00a4ef',
    rounds: ['Phone Screen', 'Technical (x2)', 'Design', 'Behavioral + Hiring Manager'],
    difficulty: 'Hard',
    interviewStyle: 'Growth mindset focused, collaborative problem-solving',
    culture: 'Growth mindset, diversity-focused, learn-it-all',
    techStack: ['C#', '.NET', 'Azure', 'TypeScript', 'React'],
    sampleQuestions: [
      'How would you design Microsoft Teams?',
      'Tell me about a time you learned from failure.',
      'Implement a function to find the longest common subsequence.',
      'How do you ensure code quality in a large team?',
    ],
  },
  {
    name: 'Meta', logo: '🔷', color: '#1877f2',
    rounds: ['Recruiter Screen', 'Coding (x2)', 'System Design', 'Behavioral'],
    difficulty: 'Hard',
    interviewStyle: 'Move fast, impact-driven, coding-heavy',
    culture: 'Bold, fast-paced, open and transparent',
    techStack: ['React', 'Python', 'PHP/Hack', 'GraphQL', 'PyTorch'],
    sampleQuestions: [
      'Design the Facebook News Feed.',
      'How would you detect fake accounts at scale?',
      'Tell me about your most impactful project.',
      'Implement a function to serialize and deserialize a binary tree.',
    ],
  },
  {
    name: 'Infosys', logo: '🟢', color: '#007cc3',
    rounds: ['Online Test', 'Technical Interview', 'HR Interview'],
    difficulty: 'Medium',
    interviewStyle: 'Fundamentals-focused, project-based',
    culture: 'Learning-oriented, process-driven',
    techStack: ['Java', 'Python', 'SQL', 'Spring Boot'],
    sampleQuestions: [
      'Explain the difference between process and thread.',
      'Walk me through your final year project.',
      'What do you know about Infosys and its services?',
      'Write a program to reverse a linked list.',
    ],
  },
  {
    name: 'TCS', logo: '🔴', color: '#0066b3',
    rounds: ['Aptitude Test', 'Technical Interview', 'Managerial', 'HR'],
    difficulty: 'Medium',
    interviewStyle: 'Aptitude + academics focused',
    culture: 'Stable, large-scale, global delivery',
    techStack: ['Java', 'Python', 'SQL', '.NET'],
    sampleQuestions: [
      'What is normalization in databases? Explain with examples.',
      'Why do you want to join TCS?',
      'Explain OOP concepts with real-world examples.',
      'Are you willing to work in any technology or location?',
    ],
  },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const existing = await db.collection('companies').countDocuments();

    if (existing > 0) {
      console.log(`⚠️  ${existing} companies already exist. Skipping seed.`);
      console.log('   To re-seed, drop the companies collection first.');
      process.exit(0);
    }

    const result = await db.collection('companies').insertMany(
      companiesData.map(c => ({ ...c, createdAt: new Date(), updatedAt: new Date() }))
    );

    console.log(`✅ Seeded ${result.insertedCount} companies into MongoDB!`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
