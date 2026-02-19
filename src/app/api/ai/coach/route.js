import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ChatHistory from '@/models/ChatHistory';
import User from '@/models/User';
import Session from '@/models/Session';
import { getUserIdFromRequest } from '@/lib/auth';

// ── Rate-limit helpers ──────────────────────────────────────────────
let rateLimitedUntil = 0;
const COOLDOWN_MS = 60_000;

function isRateLimited() { return Date.now() < rateLimitedUntil; }

function markRateLimited(retrySec) {
  const cooldown = retrySec ? retrySec * 1000 : COOLDOWN_MS;
  rateLimitedUntil = Date.now() + cooldown;
  console.warn(`Coach API: rate-limited, cooling down ${cooldown / 1000}s.`);
}

// ── Gemini streaming with retry ─────────────────────────────────────
async function streamGeminiWithRetry(model, prompt, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContentStream(prompt);
      return result; // returns an async iterable stream
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes('429') || err?.message?.includes('quota');
      if (is429) {
        const retryMatch = err?.message?.match(/retry in ([\d.]+)s/i);
        const retrySec = retryMatch ? parseFloat(retryMatch[1]) : null;
        if (err?.message?.includes('limit: 0')) { markRateLimited(300); return null; }
        if (attempt < maxRetries) {
          const delay = retrySec ? retrySec * 1000 : 3000 * Math.pow(2, attempt);
          console.log(`Coach API: 429 — retrying in ${delay / 1000}s (${attempt + 1}/${maxRetries})…`);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        markRateLimited(retrySec);
        return null;
      }
      console.error('Coach API Gemini error:', err?.message || err);
      return null;
    }
  }
  return null;
}

// ── Build user-context block for the prompt ─────────────────────────
async function buildUserContext(userId) {
  try {
    const user = await User.findById(userId).lean();
    if (!user) return '';

    const recentSessions = await Session.find({ userId })
      .sort({ date: -1 })
      .limit(5)
      .lean();

    const categoryScores = user.categoryScores instanceof Map
      ? Object.fromEntries(user.categoryScores)
      : user.categoryScores || {};

    const lines = [
      `\n--- USER PROFILE (use this to personalize your advice) ---`,
      `Name: ${user.name}`,
      `Target Role: ${user.targetRole || 'Not specified'}`,
      `Experience Level: ${user.experienceLevel || 'Mid-Level'}`,
      `Total Practice Sessions: ${user.totalSessions || 0}`,
      `Average Score: ${user.avgScore || 0}/100`,
      `Current Streak: ${user.streak || 0} days`,
      `Level: ${user.level || 1} (${user.xp || 0} XP)`,
    ];

    if (Object.keys(categoryScores).length > 0) {
      lines.push(`Category Scores: ${Object.entries(categoryScores).map(([k, v]) => `${k}: ${v}/100`).join(', ')}`);
    }

    if (recentSessions.length > 0) {
      lines.push(`\nRecent Sessions:`);
      recentSessions.forEach(s => {
        lines.push(`  • ${s.type} — Score: ${s.score}/100, Difficulty: ${s.difficulty}, Duration: ${s.duration}min`);
      });
    }

    // Identify weak areas
    if (Object.keys(categoryScores).length > 0) {
      const sorted = Object.entries(categoryScores).sort((a, b) => a[1] - b[1]);
      if (sorted.length > 0 && sorted[0][1] < 70) {
        lines.push(`\nWeak areas needing improvement: ${sorted.filter(([, v]) => v < 70).map(([k, v]) => `${k} (${v}/100)`).join(', ')}`);
      }
    }

    lines.push(`--- END USER PROFILE ---\n`);
    return lines.join('\n');
  } catch (err) {
    console.error('Failed to build user context:', err?.message);
    return '';
  }
}

// ── Fallback responses (expanded) ───────────────────────────────────
const fallbackResponses = {
  star: `Great question about behavioral interviews! Here's my guidance:\n\n**The STAR Method is your best friend:**\n\n1. **Situation** — Set the context (15-20% of your answer)\n2. **Task** — Describe your responsibility (10-15%)\n3. **Action** — Detail what YOU did specifically (50-60%)\n4. **Result** — Share measurable outcomes (15-20%)\n\n**Pro Tips:**\n• Always use "I" not "we" to show your individual contribution\n• Include specific numbers and metrics\n• Prepare 5-8 stories that cover different competencies\n• Practice out loud until the story flows naturally\n\nWould you like to practice a behavioral question now?`,

  salary: `Salary negotiation is crucial! Here's my framework:\n\n**Before the Conversation:**\n• Research market rates on Glassdoor, Levels.fyi, Payscale\n• Know your walk-away number and ideal number\n• Get competing offers if possible\n\n**During Negotiation:**\n• Let them make the first offer\n• Express enthusiasm before negotiating\n• Use data: "Based on market research, the range for this role is…"\n• Negotiate total compensation, not just base salary\n\n**Key Phrases:**\n• "I'm very excited about this role. Based on my research and experience, I was expecting a range of X to Y."\n• "Is there flexibility in the compensation package?"\n\nWant me to help you practice this conversation?`,

  introduction: `"Tell me about yourself" is often the first question. Here's my proven formula:\n\n**The Present-Past-Future Framework:**\n\n1. **Present** (1-2 sentences): Your current role and key achievement\n2. **Past** (2-3 sentences): Relevant experience that led you here\n3. **Future** (1-2 sentences): Why this role excites you\n\n**Example structure:**\n"Currently, I'm a [role] at [company], where I [key achievement]. Before that, I [relevant past experience]. I'm excited about this role because [connection to the opportunity]."\n\n**Keep it to 60-90 seconds!**\n\nWant me to help you craft your personal pitch?`,

  leadership: `Leadership questions assess your ability to guide and inspire others. Here's how to nail them:\n\n**Framework — The Leadership IMPACT Model:**\n\n1. **Inspire** — How did you set the vision?\n2. **Motivate** — How did you energize your team?\n3. **Plan** — What strategy did you create?\n4. **Act** — What steps did you take?\n5. **Communicate** — How did you keep stakeholders aligned?\n6. **Track** — What were the results?\n\n**Strong Answer Elements:**\n• Specific team size and context\n• Challenges you overcame as a leader\n• How you handled conflict or underperformance\n• Measurable outcomes (revenue, efficiency, retention)\n\n**Common Leadership Questions:**\n• "Tell me about a time you led a team through a difficult project"\n• "How do you handle underperforming team members?"\n• "Describe your leadership style"\n\nShall I help you practice one of these?`,

  technical: `Technical interviews can feel intense, but preparation makes all the difference:\n\n**Preparation Strategy:**\n\n1. **Know the fundamentals** — Review core concepts for your field\n2. **Think out loud** — Interviewers want to see your problem-solving process\n3. **Ask clarifying questions** — Don't jump straight into solving\n4. **Start with brute force** — Then optimize\n\n**During the Interview:**\n• Restate the problem in your own words\n• Walk through examples before coding\n• Discuss trade-offs between approaches\n• Test your solution with edge cases\n\n**Post-Answer:**\n• Discuss time and space complexity\n• Mention how you'd improve with more time\n• Connect to real-world applications\n\nWhat specific technical area would you like to focus on?`,

  remote: `Remote interview tips are essential in today's work environment:\n\n**Setup Checklist:**\n• Test your camera, mic, and internet 30 minutes before\n• Use a clean, well-lit background\n• Close all unnecessary tabs and apps\n• Have a backup plan (phone hotspot, phone number)\n\n**Virtual Communication Tips:**\n• Look directly at the camera (not the screen) when speaking\n• Pause slightly before answering to avoid audio overlap\n• Use hand gestures naturally — they increase engagement\n• Nod and smile to show active listening\n\n**Common Remote Interview Pitfalls:**\n• Poor lighting making you look unprofessional\n• Background noise or interruptions\n• Looking at notes too obviously\n• Network lag causing awkward pauses\n\nWant me to do a mock remote interview setup review?`,

  weakness: `The "weakness" question is a classic! Here's how to handle it authentically:\n\n**The Formula:**\n1. **Name a real weakness** (not a disguised strength)\n2. **Show self-awareness** about its impact\n3. **Describe concrete steps you're taking** to improve\n4. **Share progress** you've already made\n\n**Good Example:**\n"I used to struggle with delegation — I wanted to do everything myself to ensure quality. I realized this slowed the team down, so I started assigning tasks with clear expectations and checkpoints. Last quarter, this approach helped my team deliver 30% faster."\n\n**Avoid:**\n• "I'm a perfectionist" (cliché)\n• "I work too hard" (not believable)\n• A weakness critical to the role\n• Saying you have no weaknesses\n\nWant to craft your weakness answer together?`,

  culture: `Culture fit questions assess whether you'll thrive in the company's environment:\n\n**Research Strategy:**\n• Read the company's mission, values, and recent blog posts\n• Check Glassdoor reviews for cultural insights\n• Look at their social media for team culture clues\n• Review the job description for value-related keywords\n\n**Common Culture Questions & Approaches:**\n\n**"Why do you want to work here?"**\n→ Connect your values to their mission + cite something specific\n\n**"Describe your ideal work environment"**\n→ Align with what you've researched about them\n\n**"How do you handle conflict?"**\n→ Show emotional intelligence and collaboration\n\n**"What motivates you?"**\n→ Connect to the role's impact and growth opportunities\n\n**Pro Tip:** Prepare 2-3 thoughtful questions about their culture to ask at the end!\n\nWhich type of culture question would you like to practice?`,

  anxiety: `Interview anxiety is completely normal — even experienced professionals feel it! Here are proven strategies:\n\n**Before the Interview:**\n• **Power posing** for 2 minutes (research shows it boosts confidence)\n• **Box breathing**: inhale 4s → hold 4s → exhale 4s → hold 4s\n• **Visualize success** — imagine yourself answering confidently\n• **Arrive/log in 10 minutes early** to settle nerves\n\n**During the Interview:**\n• **Pause before answering** — silence feels longer to you than to them\n• **Reframe nervousness as excitement** — the physical symptoms are identical\n• **Focus on the conversation**, not on performance\n• **It's okay to say "Great question, let me think about that"**\n\n**Mindset Shifts:**\n• It's a two-way conversation, not an interrogation\n• They want you to succeed — they need to fill the role!\n• One interview doesn't define your career\n\nWould you like me to guide you through a calming practice exercise?`,

  questions: `Asking great questions shows genuine interest and helps you evaluate the role:\n\n**Top Questions to Ask:**\n\n**About the Role:**\n• "What does success look like in the first 90 days?"\n• "What's the biggest challenge facing the team right now?"\n• "How is performance measured and reviewed?"\n\n**About the Team:**\n• "Can you describe the team's working style?"\n• "How does the team handle disagreements or differing opinions?"\n• "What's the onboarding process like?"\n\n**About Growth:**\n• "What career development opportunities are available?"\n• "Where have previous people in this role progressed to?"\n\n**About the Company:**\n• "What are the company's biggest priorities this year?"\n• "How has the company culture evolved recently?"\n\n**Avoid Asking:**\n• Anything easily found on their website\n• Salary/benefits in the first interview (unless they bring it up)\n• "Did I get the job?"\n\nWant help tailoring questions for a specific company?`,
};

function getFallbackResponse(message) {
  const lower = message.toLowerCase();
  if (lower.includes('star') || lower.includes('behavioral')) return fallbackResponses.star;
  if (lower.includes('salary') || lower.includes('negotiat') || lower.includes('compensation') || lower.includes('offer')) return fallbackResponses.salary;
  if (lower.includes('tell me about yourself') || lower.includes('introduce')) return fallbackResponses.introduction;
  if (lower.includes('leader') || lower.includes('manage') || lower.includes('team lead')) return fallbackResponses.leadership;
  if (lower.includes('technical') || lower.includes('coding') || lower.includes('algorithm') || lower.includes('system design')) return fallbackResponses.technical;
  if (lower.includes('remote') || lower.includes('virtual') || lower.includes('video call')) return fallbackResponses.remote;
  if (lower.includes('weakness') || lower.includes('flaw') || lower.includes('improve')) return fallbackResponses.weakness;
  if (lower.includes('culture') || lower.includes('fit') || lower.includes('value') || lower.includes('why this company')) return fallbackResponses.culture;
  if (lower.includes('nervous') || lower.includes('anxious') || lower.includes('anxiety') || lower.includes('stress') || lower.includes('scared')) return fallbackResponses.anxiety;
  if (lower.includes('question') || lower.includes('ask the interviewer') || lower.includes('what to ask')) return fallbackResponses.questions;

  // Generic fallback
  return `That's a great area to focus on! Here are my recommendations:\n\n**Key Interview Success Strategies:**\n\n1. **Research thoroughly** — Know the company, role, and interviewer\n2. **Prepare your stories** — Have 5-8 strong STAR examples ready\n3. **Practice actively** — Record yourself and review critically\n4. **Ask great questions** — Show genuine curiosity about the role\n5. **Follow up** — Send a thoughtful thank-you email within 24 hours\n\n**Common Mistakes to Avoid:**\n• Speaking too generally without specific examples\n• Not connecting your experience to the role requirements\n• Failing to research the company and interviewer\n• Not preparing questions to ask\n• Negative talk about previous employers\n\n**Your Action Items:**\n- Practice 3 questions daily on this platform\n- Record and review at least one answer per session\n- Research one company per week in your target industry\n- Build a "story bank" of 8-10 experiences you can adapt\n\nWhat specific area would you like to dive deeper into? I can help with behavioral, technical, leadership, or any other interview topic!`;
}

// ── GET: Load chat history ──────────────────────────────────────────
export async function GET(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Get or create the user's active conversation
    let chat = await ChatHistory.findOne({ userId }).sort({ updatedAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      messages: chat?.messages?.map(m => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
      })) || [],
      chatId: chat?._id?.toString() || null,
    });
  } catch (error) {
    console.error('Coach GET error:', error);
    return NextResponse.json({ error: 'Failed to load chat history' }, { status: 500 });
  }
}

// ── DELETE: Clear chat history ──────────────────────────────────────
export async function DELETE(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    await ChatHistory.deleteMany({ userId });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Coach DELETE error:', error);
    return NextResponse.json({ error: 'Failed to clear chat' }, { status: 500 });
  }
}

// ── POST: Send message (streaming) ──────────────────────────────────
export async function POST(request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, history } = await request.json();
    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    await dbConnect();

    const apiKey = process.env.GEMINI_API_KEY;
    const canUseAI = apiKey && apiKey !== 'your-key-here' && !isRateLimited();

    if (canUseAI) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        // Build personalized prompt with user context
        const userContext = await buildUserContext(userId);
        const chatHistory = (history || [])
          .slice(-10)
          .map(m => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content}`)
          .join('\n');

        const prompt = `You are an expert, encouraging, and highly personalized AI interview coach. You have access to the user's practice data below — reference it naturally to give tailored advice. Be supportive but honest. Use markdown formatting (bold, lists, headers) for clarity. Keep responses focused and actionable (medium length).
${userContext}
Conversation so far:
${chatHistory}

User: ${message}

Respond as the interview coach:`;

        // Try streaming
        const streamResult = await streamGeminiWithRetry(model, prompt);
        if (streamResult) {
          let fullText = '';

          const readableStream = new ReadableStream({
            async start(controller) {
              try {
                const encoder = new TextEncoder();
                for await (const chunk of streamResult.stream) {
                  const text = chunk.text();
                  if (text) {
                    fullText += text;
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token: text })}\n\n`));
                  }
                }

                // Send done signal
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
                controller.close();

                // Save to DB after stream completes
                saveToHistory(userId, message, fullText).catch(err =>
                  console.error('Failed to save chat:', err?.message)
                );
              } catch (err) {
                console.error('Stream error:', err?.message);
                controller.enqueue(
                  new TextEncoder().encode(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`)
                );
                controller.close();
              }
            },
          });

          return new Response(readableStream, {
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache',
              'Connection': 'keep-alive',
            },
          });
        }
        // Fell through — use fallback
      } catch (aiError) {
        console.error('Gemini AI error:', aiError?.message || aiError);
      }
    }

    // Fallback: topic-matched response (non-streaming)
    const response = getFallbackResponse(message);

    // Save to DB
    await saveToHistory(userId, message, response);

    return NextResponse.json({ response, streamed: false });
  } catch (error) {
    console.error('Coach POST error:', error);
    return NextResponse.json({ error: 'Failed to get response' }, { status: 500 });
  }
}

// ── Helper: save user + assistant messages to DB ────────────────────
async function saveToHistory(userId, userMessage, assistantMessage) {
  try {
    // Find or create the latest conversation
    let chat = await ChatHistory.findOne({ userId }).sort({ updatedAt: -1 });

    if (!chat || chat.messages.length >= 190) {
      // Start a new conversation if none exists or current one is near cap
      chat = new ChatHistory({ userId, messages: [] });
    }

    chat.messages.push(
      { role: 'user', content: userMessage },
      { role: 'assistant', content: assistantMessage }
    );

    await chat.save();
  } catch (err) {
    console.error('saveToHistory error:', err?.message);
  }
}
