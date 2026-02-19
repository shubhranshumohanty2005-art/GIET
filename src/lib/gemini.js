// Gemini AI client for interview feedback, coaching, and resume analysis
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

// Rate limit tracking — avoid hammering the API when quota is exhausted
let rateLimitedUntil = 0; // timestamp (ms) until which we should skip API calls
const RATE_LIMIT_COOLDOWN_MS = 60 * 1000; // 60-second cooldown after a 429

function getClient() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your-key-here') return null;
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

function isRateLimited() {
  return Date.now() < rateLimitedUntil;
}

function markRateLimited(retryAfterSec) {
  const cooldown = retryAfterSec
    ? retryAfterSec * 1000
    : RATE_LIMIT_COOLDOWN_MS;
  rateLimitedUntil = Date.now() + cooldown;
  console.warn(`Gemini API rate-limited. Cooling down for ${cooldown / 1000}s. Using fallback responses.`);
}

/**
 * Call Gemini with retry + exponential backoff.
 * Returns the text response on success, or null on failure (caller should fallback).
 */
async function callGemini(prompt, { maxRetries = 2, initialDelayMs = 2000 } = {}) {
  const client = getClient();
  if (!client) return null;

  // Skip if we already know we're rate-limited
  if (isRateLimited()) {
    console.log('Gemini API in cooldown — using fallback response.');
    return null;
  }

  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      lastError = error;

      // Check if it's a rate limit (429) error
      const is429 =
        error?.status === 429 ||
        error?.message?.includes('429') ||
        error?.message?.includes('Too Many Requests') ||
        error?.message?.includes('quota');

      if (is429) {
        // Extract retry delay if present
        const retryMatch = error?.message?.match(/retry in ([\d.]+)s/i);
        const retryAfterSec = retryMatch ? parseFloat(retryMatch[1]) : null;

        // If quota limit is 0, the free tier is completely exhausted — no point retrying
        if (error?.message?.includes('limit: 0')) {
          markRateLimited(300); // 5-minute cooldown for exhausted quota
          return null;
        }

        if (attempt < maxRetries) {
          const delay = retryAfterSec
            ? retryAfterSec * 1000
            : initialDelayMs * Math.pow(2, attempt);
          console.log(`Gemini 429 — retrying in ${delay / 1000}s (attempt ${attempt + 1}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        // All retries exhausted
        markRateLimited(retryAfterSec);
        return null;
      }

      // Non-429 error — don't retry
      console.error('Gemini API error (non-retryable):', error?.message || error);
      return null;
    }
  }

  console.error('Gemini API max retries reached:', lastError?.message || lastError);
  return null;
}

// ---- Exported Functions ----

export async function evaluateAnswer(question, answer, category = 'General') {
  const prompt = `You are an expert interview coach. Evaluate this interview answer.

Question: "${question}"
Category: ${category}
Candidate's Answer: "${answer}"

Provide a JSON response with this exact structure:
{
  "overallScore": <number 0-100>,
  "contentRelevance": <number 0-100>,
  "communicationClarity": <number 0-100>,
  "starMethodScore": <number 0-100>,
  "starBreakdown": {
    "situation": "<feedback>",
    "task": "<feedback>",
    "action": "<feedback>",
    "result": "<feedback>"
  },
  "strengths": ["<strength1>", "<strength2>"],
  "improvements": ["<improvement1>", "<improvement2>"],
  "idealAnswer": "<brief ideal answer outline>",
  "tips": ["<tip1>", "<tip2>"]
}

Be constructive and specific. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error('Failed to parse Gemini evaluation response:', parseErr.message);
    }
  }
  return getMockFeedback(question, answer);
}

export async function coachChat(messages, userContext = {}) {
  const conversationHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content}`).join('\n');

  const prompt = `You are an expert AI interview coach. You are friendly, supportive, and practical.

User Context:
- Target Role: ${userContext.targetRole || 'Not specified'}
- Experience: ${userContext.experienceLevel || 'Not specified'}
- Average Score: ${userContext.avgScore || 'N/A'}
- Total Sessions: ${userContext.totalSessions || 0}

Conversation:
${conversationHistory}

Provide a helpful, concise coaching response. Be conversational and encouraging. Give specific, actionable advice.`;

  const text = await callGemini(prompt);
  if (text) return text;
  return getMockCoachResponse(messages);
}

export async function analyzeResume(resumeText) {
  const prompt = `Analyze this resume and generate personalized interview questions, plus detailed improvement suggestions.

Resume:
${resumeText}

Provide a JSON response:
{
  "extractedSkills": ["<skill1>", "<skill2>", ...],
  "experience": ["<experience summary 1>", ...],
  "strengths": ["<strength1>", ...],
  "gaps": ["<gap1>", ...],
  "bulletPointFixes": [
    { "original": "<weak bullet point from resume>", "improved": "<rewritten stronger version>", "reason": "<why this is better>" }
  ],
  "actionVerbSuggestions": ["<verb1>", "<verb2>", "<verb3>"],
  "atsScore": <0-100>,
  "atsTips": ["<tip to improve ATS compatibility>"],
  "suggestedProjects": [
    { "title": "<project to fill a gap>", "skills": ["<skill>"], "duration": "<time estimate>" }
  ],
  "personalizedQuestions": [
    { "question": "<q1>", "type": "<Behavioral|Technical|Situational>", "basedOn": "<what it's based on>" },
    ...
  ],
  "overallAssessment": "<brief assessment>"
}

Generate at least 10 personalized questions. Include at least 3 bullet point fixes. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error('Failed to parse Gemini resume response:', parseErr.message);
    }
  }
  return getMockResumeAnalysis();
}

// ---- New AI Functions ----

export async function explainConcept(question, userAnswer, concept = '') {
  const prompt = `You are a friendly teacher explaining a concept to a beginner.

The student was asked: "${question}"
Their answer: "${userAnswer}"
${concept ? `Concept to explain: ${concept}` : ''}

Explain the correct concept in VERY SIMPLE language — like you're explaining to a 10-year-old:
1. Use simple everyday words
2. Give a real-world analogy
3. Give a short, clear example
4. Then show what a good interview answer would look like

Keep it encouraging and under 200 words.`;

  const text = await callGemini(prompt);
  return text || "Think of it like building with blocks! Every concept has smaller pieces. Let's break it down:\n\n**Simple explanation:** This concept is about organizing how things work together, step by step.\n\n**Analogy:** It's like a recipe — you need ingredients (inputs), steps (process), and a dish (output).\n\n**Example:** When you log into a website, your password goes through a check (authentication), then you get access (authorization).\n\n**Good answer:** \"In my project, I implemented [concept] by breaking it into smaller parts, testing each one, and combining them to solve the problem.\"";
}

export async function analyzeWeaknesses(sessions) {
  const sessionSummary = sessions.slice(0, 20).map(s => ({
    type: s.type,
    score: s.score,
    date: s.date,
    questionCount: s.questions?.length || 0,
  }));

  const prompt = `Analyze this interview practice history and identify patterns of weakness.

Session Data (most recent 20):
${JSON.stringify(sessionSummary, null, 2)}

Provide a JSON response:
{
  "topWeaknesses": [
    { "area": "<weakness>", "severity": "<high|medium|low>", "evidence": "<what data shows this>", "suggestion": "<specific actionable tip>" }
  ],
  "fillerWordTips": ["<tip for reducing filler words>"],
  "improvementPlan": [
    { "week": 1, "focus": "<area>", "tasks": ["<task1>", "<task2>"] },
    { "week": 2, "focus": "<area>", "tasks": ["<task1>", "<task2>"] },
    { "week": 3, "focus": "<area>", "tasks": ["<task1>", "<task2>"] },
    { "week": 4, "focus": "<area>", "tasks": ["<task1>", "<task2>"] }
  ],
  "strengths": ["<strength1>", "<strength2>"],
  "overallInsight": "<1-2 sentence summary>"
}

Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse weakness analysis:', e.message);
    }
  }
  return {
    topWeaknesses: [
      { area: 'Structured Answers', severity: 'high', evidence: 'STAR method scores below 60% in recent sessions', suggestion: 'Practice the STAR method: Situation, Task, Action, Result for every behavioral question' },
      { area: 'Technical Depth', severity: 'medium', evidence: 'Technical interview scores averaging 65%', suggestion: 'Review core concepts daily — spend 15 min on fundamentals' },
      { area: 'Confidence', severity: 'medium', evidence: 'Scores improve in later questions, suggesting warm-up issues', suggestion: 'Do a 2-minute warm-up before each session' },
    ],
    fillerWordTips: ['Pause instead of saying "um" or "like"', 'Practice speaking slowly and deliberately', 'Record yourself and count filler words'],
    improvementPlan: [
      { week: 1, focus: 'STAR Method', tasks: ['Practice 3 STAR stories daily', 'Write down key achievements with numbers'] },
      { week: 2, focus: 'Technical Skills', tasks: ['Review 5 core concepts', 'Practice explaining technical topics simply'] },
      { week: 3, focus: 'Communication', tasks: ['Do mock interviews with timer', 'Practice concise 2-min answers'] },
      { week: 4, focus: 'Confidence Building', tasks: ['Record and review your answers', 'Do stress interview mode practice'] },
    ],
    strengths: ['Consistent practice habit', 'Good across multiple categories'],
    overallInsight: 'Your biggest area for improvement is structuring answers using the STAR method. Focus on this for the fastest score improvement.',
  };
}

export async function recommendCareer(profile) {
  const prompt = `You are an expert career counselor. Based on this student profile, recommend suitable career paths.

Profile:
- Interests: ${profile.interests || 'Not specified'}
- Skills: ${profile.skills || 'Not specified'}
- Education: ${profile.education || 'Not specified'}
- Experience Level: ${profile.experience || 'Fresher'}
- Preferred Work Style: ${profile.workStyle || 'Not specified'}

Provide a JSON response:
{
  "careerPaths": [
    {
      "title": "<career title>",
      "match": <0-100>,
      "description": "<1 line description>",
      "requiredSkills": ["<skill1>", "<skill2>"],
      "salaryRange": "<range in INR/USD>",
      "growthOutlook": "<high|medium|low>",
      "interviewDifficulty": "<easy|moderate|hard>",
      "nextSteps": ["<step1>", "<step2>"]
    }
  ],
  "skillGaps": ["<gap1>", "<gap2>"],
  "suggestedProjects": [
    { "title": "<project>", "skills": ["<skill>"], "duration": "<time>" }
  ],
  "overallAdvice": "<2-3 sentence personalized advice>"
}

Recommend 4-6 career paths. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse career recommendation:', e.message);
    }
  }
  return {
    careerPaths: [
      { title: 'Software Developer', match: 85, description: 'Build applications and systems', requiredSkills: ['Programming', 'Problem Solving', 'Data Structures'], salaryRange: '₹6-25 LPA', growthOutlook: 'high', interviewDifficulty: 'hard', nextSteps: ['Learn DSA', 'Build projects'] },
      { title: 'Data Analyst', match: 75, description: 'Analyze data to drive business decisions', requiredSkills: ['SQL', 'Excel', 'Statistics', 'Python'], salaryRange: '₹5-18 LPA', growthOutlook: 'high', interviewDifficulty: 'moderate', nextSteps: ['Learn SQL', 'Take statistics course'] },
      { title: 'Product Manager', match: 70, description: 'Lead product strategy and development', requiredSkills: ['Communication', 'Analytics', 'Strategy'], salaryRange: '₹8-30 LPA', growthOutlook: 'high', interviewDifficulty: 'hard', nextSteps: ['Build a side project', 'Learn product frameworks'] },
      { title: 'UI/UX Designer', match: 65, description: 'Design user experiences and interfaces', requiredSkills: ['Figma', 'User Research', 'Prototyping'], salaryRange: '₹4-20 LPA', growthOutlook: 'medium', interviewDifficulty: 'moderate', nextSteps: ['Learn Figma', 'Build portfolio'] },
    ],
    skillGaps: ['Data Structures & Algorithms', 'System Design', 'Communication Skills'],
    suggestedProjects: [
      { title: 'Personal Portfolio Website', skills: ['HTML', 'CSS', 'JavaScript'], duration: '1 week' },
      { title: 'Task Management App', skills: ['React', 'Node.js', 'MongoDB'], duration: '2 weeks' },
    ],
    overallAdvice: 'Based on your profile, software development and data analysis are strong matches. Focus on building practical projects and improving your DSA skills for interview success.',
  };
}

export async function generateAdaptiveQuestion(previousQuestion, previousAnswer, category, depth = 1) {
  const prompt = `You are a tough interview panelist. Based on the candidate's previous answer, generate a follow-up question.

Previous Question: "${previousQuestion}"
Candidate's Answer: "${previousAnswer}"
Category: ${category}
Depth Level: ${depth} (1=surface, 2=probing, 3=deep/stress)

Rules:
- If depth=1: Ask a clarifying follow-up
- If depth=2: Ask a probing cross-question that tests deeper understanding  
- If depth=3: Ask a stress/challenging question that pushes the candidate

Return JSON:
{
  "question": "<the follow-up question>",
  "type": "<follow-up|cross-question|stress-question>",
  "hint": "<a small hint for the candidate>",
  "expectedTopics": ["<topic1>", "<topic2>"]
}

Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse adaptive question:', e.message);
    }
  }
  return {
    question: "Can you elaborate more on the specific challenges you faced and how you overcame them?",
    type: "follow-up",
    hint: "Focus on measurable outcomes",
    expectedTopics: ["problem-solving", "results"],
  };
}

export async function translateAnswer(answer, fromLang, toLang = 'English') {
  const prompt = `Translate the following interview answer from ${fromLang} to professional ${toLang}. Make it sound polished and corporate-ready.

Original answer (${fromLang}):
"${answer}"

Provide a JSON response:
{
  "translation": "<polished professional translation>",
  "tips": ["<tip for saying this better>"],
  "keyPhrases": ["<professional phrase used>"]
}

Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse translation:', e.message);
    }
  }
  return { translation: answer, tips: ['Try to use action verbs'], keyPhrases: [] };
}

// ---- Micro-Course Pivot ----
export async function generateMicroCourse(question, answer, score, category = 'General') {
  const prompt = `You are an expert interview coach. The candidate scored ${score}% on this question, which is a fail.
Generate a focused 2-minute "crash course" to fill the specific knowledge gap.

Question (${category}): "${question}"
Candidate's Answer: "${answer}"
Score: ${score}%

Create a structured mini-lesson. Return JSON:
{
  "title": "<crash course title>",
  "keyConceptTitle": "<main concept they missed>",
  "keyConceptExplanation": "<clear 3-4 sentence explanation>",
  "commonMisconceptions": ["<misconception1>", "<misconception2>"],
  "quickPracticeTip": "<one actionable thing to practice right now>",
  "memoryAnchor": "<analogy or mnemonic to remember the concept>",
  "betterAnswer": "<example of what a strong answer would look like>",
  "furtherReading": ["<topic1 to study>", "<topic2 to study>"]
}

Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse micro-course:', e.message);
    }
  }
  return {
    title: `Quick Fix: ${category} Basics`,
    keyConceptTitle: 'Structuring Your Answer',
    keyConceptExplanation: 'The key to answering this type of question is to break your response into clear parts. Start with context, explain your role, detail your actions, and quantify the outcome. This structure shows interviewers you can communicate complex ideas clearly.',
    commonMisconceptions: [
      'Giving a vague, general answer is enough',
      'The interviewer only cares about the final result, not the process',
    ],
    quickPracticeTip: 'Re-answer this question right now using the STAR method: State the Situation (1 sentence), your Task (1 sentence), your Actions (2-3 sentences), and the Result (1 sentence with numbers).',
    memoryAnchor: 'Think of it like a movie trailer: Setup → Conflict → Hero Action → Happy Ending. Every interview answer is a mini-movie about YOU as the hero.',
    betterAnswer: 'A strong answer would include specific context, clearly defined responsibilities, detailed step-by-step actions you took, and measurable outcomes that demonstrate your impact.',
    furtherReading: ['STAR Method deep dive', `${category} interview patterns`],
  };
}

// ---- Cringe Analysis ----
export async function analyzeCringe(answer, category = 'General') {
  const prompt = `You are an expert communication coach who analyzes interview answers for "soft skill" issues.
Analyze this interview answer for presentation quality, tone, and communication red flags.

Category: ${category}
Answer: "${answer}"

Evaluate and return JSON:
{
  "vibeScore": <number 0-100>,
  "vibeLabel": "<one of: 'Too Arrogant', 'Slightly Cocky', 'Confident', 'Slightly Insecure', 'Too Meek'>",
  "vibeExplanation": "<1-2 sentences explaining the vibe>",
  "fillerWordAnalysis": {
    "detected": ["<word1>", "<word2>"],
    "count": <number>,
    "severity": "<none|mild|moderate|severe>",
    "tip": "<specific tip to reduce fillers>"
  },
  "pacing": {
    "assessment": "<too rushed|good|too slow>",
    "wordsPerMinEstimate": <number>,
    "tip": "<pacing tip>"
  },
  "eyeContactTips": ["<tip for maintaining eye contact during video interviews>"],
  "bodyLanguageTips": ["<tip about body language/posture>"],
  "presentationScore": <number 0-100>,
  "topCringeMoments": ["<specific phrase or pattern that sounds bad>"],
  "fixedVersion": "<a rewritten version of a cringy part, showing how to say it better>"
}

Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse cringe analysis:', e.message);
    }
  }

  // Fallback analysis
  const words = answer.toLowerCase().split(/\s+/);
  const fillerWords = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'literally', 'so', 'well', 'right', 'just'];
  const detectedFillers = fillerWords.filter(fw => words.includes(fw));
  const fillerCount = detectedFillers.reduce((sum, fw) => sum + words.filter(w => w === fw).length, 0);
  const arrogantPhrases = ['obviously', 'clearly', 'everyone knows', 'easy', 'trivial', 'no brainer'];
  const meekPhrases = ['i think maybe', 'i guess', 'sort of', 'kind of', 'not sure', 'probably'];
  const hasArrogance = arrogantPhrases.some(p => answer.toLowerCase().includes(p));
  const hasMeek = meekPhrases.some(p => answer.toLowerCase().includes(p));

  return {
    vibeScore: hasArrogance ? 35 : hasMeek ? 40 : 75,
    vibeLabel: hasArrogance ? 'Slightly Cocky' : hasMeek ? 'Slightly Insecure' : 'Confident',
    vibeExplanation: hasArrogance
      ? 'Your answer uses phrases that may come across as dismissive. Soften your tone while keeping confidence.'
      : hasMeek
      ? 'Your answer sounds uncertain. Use more definitive language to project confidence.'
      : 'Your tone strikes a good balance between confident and approachable.',
    fillerWordAnalysis: {
      detected: detectedFillers,
      count: fillerCount,
      severity: fillerCount === 0 ? 'none' : fillerCount <= 2 ? 'mild' : fillerCount <= 5 ? 'moderate' : 'severe',
      tip: fillerCount > 0 ? 'Replace filler words with a brief pause. Silence sounds more professional than "um".' : 'Great job keeping filler words out of your answer!',
    },
    pacing: {
      assessment: words.length < 30 ? 'too rushed' : words.length > 200 ? 'too slow' : 'good',
      wordsPerMinEstimate: words.length * 2,
      tip: words.length < 30 ? 'Expand your answer with more detail and examples.' : 'Good pacing — aim for 150-180 words per minute.',
    },
    eyeContactTips: ['Look at the camera lens, not the screen, during video interviews', 'Use the 50/70 rule: maintain eye contact 50% while speaking, 70% while listening'],
    bodyLanguageTips: ['Sit up straight with shoulders back', 'Use hand gestures to emphasize key points', 'Avoid crossing arms — keep an open posture'],
    presentationScore: hasArrogance ? 50 : hasMeek ? 45 : 72,
    topCringeMoments: hasArrogance ? ['"Obviously" — this dismisses the interviewer\'s question'] : hasMeek ? ['"I think maybe" — this undermines your credibility'] : ['No major cringe moments detected!'],
    fixedVersion: hasArrogance ? 'Replace "Obviously, I handled it" with "I was able to handle it by..."' : hasMeek ? 'Replace "I think maybe I did okay" with "I successfully delivered the project by..."' : 'Your answer reads well as-is!',
  };
}

// ---- Real-Time Pivot ----
export async function generatePivotQuestion(currentQuestion, currentAnswer, category = 'General') {
  const prompt = `You are a senior interviewer who just changed their mind mid-interview.
The candidate was answering a question, but now the project requirements have changed.
Generate a "pivot" scenario that tests the candidate's agility and adaptability.

Original Question: "${currentQuestion}"
Candidate's In-Progress Answer: "${currentAnswer}"
Category: ${category}

Create a dramatic mid-interview pivot. Return JSON:
{
  "pivotScenario": "<the changed requirement/situation — 2-3 sentences>",
  "pivotQuestion": "<the new question they must answer now>",
  "whyItChanged": "<1 sentence context for why requirements changed>",
  "whatIsBeingTested": "<what skill this really tests>",
  "hint": "<a subtle hint to help the candidate>",
  "adaptationTips": ["<tip1 for handling pivots>", "<tip2>"]
}

Make it realistic and challenging. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse pivot question:', e.message);
    }
  }
  return {
    pivotScenario: 'Plot twist! The client just called — they want to completely change the project scope. The timeline stays the same, but the priorities have shifted dramatically. Your original approach won\'t work anymore.',
    pivotQuestion: 'The stakeholders just changed the requirements mid-sprint. Your team has already completed 60% of the work. How do you handle this situation while keeping the team motivated and meeting the deadline?',
    whyItChanged: 'Market conditions shifted, and the client needs to pivot to stay competitive.',
    whatIsBeingTested: 'Adaptability, stakeholder management, and ability to re-prioritize under pressure',
    hint: 'Focus on your communication strategy and how you\'d assess the impact before making decisions.',
    adaptationTips: [
      'Stay calm — acknowledge the change without panic',
      'Ask clarifying questions before committing to a new plan',
      'Show you can assess impact and re-prioritize systematically',
    ],
  };
}

// ---- Mock responses when API key not available or quota exhausted ----
function getMockFeedback(question, answer) {
  const score = Math.floor(Math.random() * 25) + 60;
  return {
    overallScore: score,
    contentRelevance: score + Math.floor(Math.random() * 10) - 5,
    communicationClarity: score + Math.floor(Math.random() * 10) - 5,
    starMethodScore: score - Math.floor(Math.random() * 10),
    starBreakdown: {
      situation: 'You provided some context but could be more specific about the circumstances.',
      task: 'The task description was clear. Good job defining your responsibility.',
      action: 'Your actions were described well. Consider adding more detail about your decision-making process.',
      result: 'Include quantifiable results to make your impact more concrete.',
    },
    strengths: [
      'Good structure in your response',
      'Relevant example chosen for the question',
    ],
    improvements: [
      'Add more specific metrics and outcomes',
      'Connect your answer back to the role you are applying for',
    ],
    idealAnswer: 'An ideal answer would include a specific situation with context, clearly defined task, detailed actions with reasoning, and measurable results that demonstrate impact.',
    tips: [
      'Practice the STAR method for behavioral questions',
      'Keep answers between 2-3 minutes',
    ],
  };
}

function getMockCoachResponse(messages) {
  const lastMessage = messages[messages.length - 1]?.content || '';
  const responses = [
    "Great question! For interview preparation, I'd recommend focusing on your STAR method stories. Have 5-7 strong examples ready that you can adapt to different questions. Each should highlight different skills like leadership, problem-solving, and teamwork.",
    "That's a common challenge! Here's what works: practice your answers out loud, not just in your head. Record yourself and listen back. You'll notice filler words and pacing issues that you can then work on correcting.",
    "Based on your practice history, I'd suggest focusing more on technical questions. Your behavioral scores are strong at 78%, but technical could use improvement at 68%. Try doing 2-3 technical questions per session.",
    "The key to salary negotiation is research. Know the market range for your role and location. When asked, give a range based on data, and express your flexibility. Focus on the total compensation package, not just base salary.",
    "For your next interview session, try this warm-up routine: 1) Review 3 of your best STAR stories, 2) Practice your elevator pitch, 3) Do some power poses for confidence, 4) Review the job description one more time.",
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

function getMockResumeAnalysis() {
  return {
    extractedSkills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'AWS', 'Git', 'Agile', 'REST APIs', 'TypeScript'],
    experience: [
      'Software Engineer at Tech Corp (2023-2025) - Full-stack development',
      'Junior Developer at StartupXYZ (2021-2023) - Frontend development',
      'CS Degree from University (2017-2021)',
    ],
    strengths: ['Strong frontend skills', 'Full-stack experience', 'Agile methodology', 'Cloud deployment experience'],
    gaps: ['Limited leadership experience mentioned', 'No system design examples', 'Could highlight quantifiable impact more'],
    personalizedQuestions: [
      { question: 'Tell me about your experience building full-stack applications at Tech Corp. What was the most challenging feature?', type: 'Technical', basedOn: 'Work experience' },
      { question: 'How did you transition from frontend to full-stack? What motivated that growth?', type: 'Behavioral', basedOn: 'Career progression' },
      { question: 'Describe a time you had to optimize React performance in production.', type: 'Technical', basedOn: 'React skill' },
      { question: 'How have you used AWS in your projects? Walk me through your deployment pipeline.', type: 'Technical', basedOn: 'AWS skill' },
      { question: "Tell me about an Agile sprint where things didn't go as planned. How did you adapt?", type: 'Situational', basedOn: 'Agile experience' },
      { question: 'What was your biggest contribution at StartupXYZ? How did it impact the business?', type: 'Behavioral', basedOn: 'Startup experience' },
      { question: 'How would you design a system for real-time data processing at scale?', type: 'Technical', basedOn: 'Gap in system design' },
      { question: 'Describe a leadership moment in your career, even if informal.', type: 'Behavioral', basedOn: 'Leadership gap' },
      { question: 'If you joined a new team with a large legacy codebase, how would you approach understanding and improving it?', type: 'Situational', basedOn: 'General' },
      { question: 'How do you stay current with web development trends and technologies?', type: 'HR', basedOn: 'Career growth' },
    ],
    overallAssessment: 'Strong technical background with solid full-stack experience. Resume would benefit from more quantifiable achievements and leadership examples. Good candidate for mid-level software engineering roles.',
  };
}

export async function generateStudyPlan(profile) {
  const prompt = `You are an expert interview coach. Create a personalized study plan for someone preparing for interviews.

Profile:
- Target Role: ${profile.targetRole || 'Software Engineer'}
- Weeks Available: ${profile.weeksAvailable || 4}
- Hours per Day: ${profile.hoursPerDay || 2}
- Weak Areas: ${profile.weakAreas || 'Not specified'}
- Interview Date: ${profile.interviewDate || 'Not specified'}

Provide a JSON response:
{
  "overview": "<1-2 sentence overview of the plan>",
  "weeks": [
    {
      "week": 1,
      "theme": "<theme for this week>",
      "dailyTasks": [
        { "day": "<Mon-Tue|Wed-Thu|Fri|Weekend>", "task": "<specific task>", "duration": "<time>", "resources": ["<resource1>"] }
      ]
    }
  ],
  "dailyReminders": ["<reminder1>", "<reminder2>"],
  "keyMetrics": [
    { "metric": "<metric name>", "value": "<target value>" }
  ]
}

Create ${profile.weeksAvailable || 4} weeks. Each week should have 4 task groups. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      console.error('Failed to parse study plan:', e.message);
    }
  }

  return {
    overview: `Your personalized ${profile.weeksAvailable || 4}-week study plan for ${profile.targetRole || 'your target role'}.`,
    weeks: [
      { week: 1, theme: 'Foundation Building', dailyTasks: [
        { day: 'Mon-Tue', task: 'Review STAR method and practice behavioral questions', duration: `${profile.hoursPerDay || 2}h`, resources: ['Question Bank', 'Flashcards'] },
        { day: 'Wed-Thu', task: 'Study core technical concepts', duration: `${profile.hoursPerDay || 2}h`, resources: ['Flashcards'] },
        { day: 'Fri', task: 'Mock interview + feedback review', duration: `${profile.hoursPerDay || 2}h`, resources: ['Practice Interview'] },
        { day: 'Weekend', task: 'Review weak areas', duration: '1h', resources: ['Weakness Tracker'] },
      ]},
      { week: 2, theme: 'Deep Practice', dailyTasks: [
        { day: 'Mon-Tue', task: 'Situational questions practice', duration: `${profile.hoursPerDay || 2}h`, resources: ['Question Bank'] },
        { day: 'Wed-Thu', task: 'Company-specific research', duration: `${profile.hoursPerDay || 2}h`, resources: ['Company Prep'] },
        { day: 'Fri', task: 'Company simulator practice', duration: `${profile.hoursPerDay || 2}h`, resources: ['Company Simulator'] },
        { day: 'Weekend', task: 'Peer battle + self-assessment', duration: '1h', resources: ['Peer Battle'] },
      ]},
    ],
    dailyReminders: ['Practice out loud', 'Record yourself', 'Focus on quality over quantity'],
    keyMetrics: [
      { metric: 'Target sessions', value: '20+' },
      { metric: 'Questions to cover', value: '80+' },
      { metric: 'Daily commitment', value: `${profile.hoursPerDay || 2}h/day` },
    ],
  };
}
