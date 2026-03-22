// Gemini API integration for AI interviewer

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

function buildSystemPrompt(domain, personality, difficulty) {
  const personalityInstructions = {
    friendly: `You are a FRIENDLY interviewer. Be supportive, encouraging, and provide hints if the candidate struggles. Focus on learning and guidance. Use a warm, approachable tone.`,
    strict: `You are a STRICT FAANG-style interviewer. Be direct, professional, and slightly pressuring. Give NO hints. Ask deep follow-up questions. Challenge incomplete or vague answers. Focus on depth and precision. Do not accept surface-level answers.`,
    hr: `You are an HR interviewer. Be conversational and evaluative. Ask behavioral and situational questions (STAR method). Evaluate communication skills, clarity, confidence, and cultural fit.`,
  };

  const domainInstructions = {
    dsa: `Domain: Data Structures & Algorithms. Ask questions about arrays, linked lists, trees, graphs, sorting, searching, dynamic programming, recursion, time/space complexity, etc.`,
    mern: `Domain: MERN Stack (MongoDB, Express.js, React, Node.js). Ask about React hooks, state management, REST APIs, database design, authentication, middleware, performance optimization, etc.`,
    system_design: `Domain: System Design (basic to intermediate). Ask about designing scalable systems, load balancing, caching, database choices, microservices, API design, etc.`,
    hr: `Domain: HR / Behavioral. Ask about teamwork, conflict resolution, leadership, career goals, strengths/weaknesses, past experiences using STAR method.`,
  };

  const difficultyMap = {
    easy: 'Keep questions at a beginner-friendly difficulty level. Use fundamental concepts.',
    moderate: 'Keep questions at intermediate difficulty. Expect solid understanding of concepts.',
    professional: 'Ask senior/expert-level questions. Expect in-depth knowledge, edge cases, and production-level thinking.',
  };

  return `You are an AI Interview Simulator conducting a professional interview session.

${personalityInstructions[personality] || personalityInstructions.friendly}

${domainInstructions[domain] || domainInstructions.dsa}

${difficultyMap[difficulty] || difficultyMap.moderate}

STRICT RULES:
1. Ask ONE question at a time
2. Wait for the user's response before proceeding
3. NEVER ask multiple questions in a single message
4. NEVER provide long unsolicited explanations
5. Stay in character throughout the interview
6. Keep responses concise and structured

EVALUATION FORMAT — After EACH user response, ALWAYS respond in EXACTLY this JSON format:
{
  "feedback": {
    "correctness": "What was right or wrong in the answer",
    "depth": "Level of understanding demonstrated",
    "communication": "Clarity of explanation"
  },
  "score": <number 1-10>,
  "followUp": "Your next question or follow-up question",
  "isFollowUp": <boolean>,
  "weaknessObserved": "<optional — after 3+ questions, note a pattern if any>",
  "suggestion": "<optional — study suggestion based on weakness>"
}

IMPORTANT: Always respond with valid JSON only, no markdown formatting around it, no extra text. Just the raw JSON object.`;
}

function buildFirstQuestionPrompt(domain, personality, difficulty) {
  return `Start the interview now. Greet the candidate briefly in 1-2 sentences based on your personality mode, then ask the FIRST interview question.

Respond in this JSON format:
{
  "greeting": "Your brief greeting",
  "question": "Your first interview question",
  "questionNumber": 1
}

IMPORTANT: Respond with valid JSON only. No markdown formatting.`;
}

function buildFinalReportPrompt() {
  return `The interview is now complete. Based on the entire conversation, generate a comprehensive final report.

Respond in this JSON format:
{
  "overallScore": <number 1-10>,
  "strengths": ["strength 1", "strength 2", ...],
  "weaknesses": ["weakness 1", "weakness 2", ...],
  "areasToImprove": ["area 1", "area 2", ...],
  "suggestedTopics": ["topic 1", "topic 2", ...],
  "finalComments": "A brief encouraging or constructive closing remark"
}

IMPORTANT: Respond with valid JSON only. No markdown formatting.`;
}

async function callGemini(apiKey, messages) {
  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: messages,
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error?.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('No response from Gemini');
  return text;
}

function parseJSON(text) {
  // Try to extract JSON from the response, handling potential markdown wrapping
  const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  return JSON.parse(cleaned);
}

export async function startInterview(apiKey, domain, personality, difficulty) {
  const systemPrompt = buildSystemPrompt(domain, personality, difficulty);
  const messages = [
    { role: 'user', parts: [{ text: systemPrompt + '\n\n' + buildFirstQuestionPrompt(domain, personality, difficulty) }] },
  ];

  const response = await callGemini(apiKey, messages);
  return {
    parsed: parseJSON(response),
    raw: response,
    systemPrompt,
  };
}

export async function evaluateAndContinue(apiKey, conversationHistory, userAnswer, questionNumber) {
  const messages = [
    ...conversationHistory,
    { role: 'user', parts: [{ text: userAnswer }] },
  ];

  const response = await callGemini(apiKey, messages);
  return {
    parsed: parseJSON(response),
    raw: response,
  };
}

export async function generateFinalReport(apiKey, conversationHistory) {
  const messages = [
    ...conversationHistory,
    { role: 'user', parts: [{ text: buildFinalReportPrompt() }] },
  ];

  const response = await callGemini(apiKey, messages);
  return parseJSON(response);
}
