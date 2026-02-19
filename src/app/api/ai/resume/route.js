import { NextResponse } from 'next/server';

// Simple in-memory rate limit tracking
let rateLimitedUntil = 0;
const COOLDOWN_MS = 60_000;

function isRateLimited() {
  return Date.now() < rateLimitedUntil;
}

function markRateLimited(retrySec) {
  const cooldown = retrySec ? retrySec * 1000 : COOLDOWN_MS;
  rateLimitedUntil = Date.now() + cooldown;
  console.warn(`Resume API: Gemini rate-limited, cooling down ${cooldown / 1000}s.`);
}

async function callGeminiWithRetry(model, prompt, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes('429') || err?.message?.includes('quota');
      if (is429) {
        const retryMatch = err?.message?.match(/retry in ([\d.]+)s/i);
        const retrySec = retryMatch ? parseFloat(retryMatch[1]) : null;

        if (err?.message?.includes('limit: 0')) {
          markRateLimited(300);
          return null;
        }

        if (attempt < maxRetries) {
          const delay = retrySec ? retrySec * 1000 : 3000 * Math.pow(2, attempt);
          console.log(`Resume API: 429 — retrying in ${delay / 1000}s (${attempt + 1}/${maxRetries})...`);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        markRateLimited(retrySec);
        return null;
      }
      console.error('Resume API Gemini error:', err?.message || err);
      return null;
    }
  }
  return null;
}

export async function POST(request) {
  try {
    const { resumeText } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-key-here' && !isRateLimited()) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `Analyze this resume and generate personalized interview questions. Respond ONLY with valid JSON (no markdown, no code fences).

Resume text:
"${resumeText.substring(0, 5000)}"

Respond with this exact JSON structure:
{
  "extractedSkills": ["skill1", "skill2", ...],
  "experience": ["experience1", "experience2", ...],
  "strengths": ["strength1", "strength2", ...],
  "gaps": ["gap1", "gap2", ...],
  "personalizedQuestions": [
    {"question": "...", "type": "Behavioral|Technical|Situational", "basedOn": "what this is based on"}
  ],
  "overallAssessment": "2-3 sentence assessment"
}

Generate 8-10 diverse questions based on the resume content.`;

        const text = await callGeminiWithRetry(model, prompt);
        if (text) {
          const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
          const analysis = JSON.parse(jsonStr);
          return NextResponse.json(analysis);
        }
        // Fell through — use fallback below
      } catch (aiError) {
        console.error('Gemini AI error:', aiError?.message || aiError);
      }
    }

    // Fallback: basic keyword extraction
    const upperText = resumeText.toUpperCase();
    const skillKeywords = ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Git', 'TypeScript', 'Java', 'C++', 'MongoDB', 'PostgreSQL', 'GraphQL', 'REST', 'Agile', 'Scrum', 'Machine Learning', 'AI', 'Data Analysis'];
    const foundSkills = skillKeywords.filter(s => upperText.includes(s.toUpperCase()));

    return NextResponse.json({
      extractedSkills: foundSkills.length > 0 ? foundSkills : ['Communication', 'Problem Solving', 'Teamwork'],
      experience: ['Professional experience detected in resume'],
      strengths: ['Relevant industry experience', 'Technical skills demonstrated'],
      gaps: ['Consider adding quantifiable achievements', 'Leadership examples could strengthen the resume'],
      personalizedQuestions: [
        { question: 'Walk me through your most impactful project.', type: 'Behavioral', basedOn: 'Work experience' },
        { question: 'How do you approach learning new technologies?', type: 'Behavioral', basedOn: 'Technical skills' },
        { question: 'Describe a challenging problem you solved recently.', type: 'Technical', basedOn: 'Problem solving' },
        { question: 'How do you handle disagreements with team members?', type: 'Situational', basedOn: 'Teamwork' },
        { question: 'What motivates you to excel in your career?', type: 'Behavioral', basedOn: 'Career goals' },
        { question: 'Explain a time you had to learn something quickly under pressure.', type: 'Behavioral', basedOn: 'Adaptability' },
        { question: 'How would you design a system to handle 100K concurrent users?', type: 'Technical', basedOn: 'Scalability' },
        { question: 'Tell me about a time you led a team or project.', type: 'Behavioral', basedOn: 'Leadership gap' },
      ],
      overallAssessment: 'Your resume shows relevant experience. Consider adding more quantifiable achievements and specific project outcomes to strengthen your interview preparation.',
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to analyze resume' }, { status: 500 });
  }
}
