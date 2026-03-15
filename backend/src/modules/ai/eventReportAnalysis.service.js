const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

function buildRefinePrompt({ eventData, reportDraft }) {
  return `You are an event report editor for NGO operations.

Task:
- Refine language and structure of this coordinator report.
- Preserve original meaning and facts.
- DO NOT add any new suggestions, recommendations, numbers, or facts.
- If a section is empty, keep it empty.
- Output ONLY JSON.

Return exact schema:
{
  "summary": string,
  "totalVolunteersParticipated": number,
  "activitiesConducted": string,
  "challengesFaced": string,
  "impactCreated": string,
  "volunteerPerformanceNotes": string,
  "suggestionsForFuture": string
}

Event:
${JSON.stringify(eventData, null, 2)}

Report draft:
${JSON.stringify(reportDraft, null, 2)}
`;
}

function buildNgoImprovementPrompt(payload) {
  const { ngoContext, reports } = payload;
  return `You are an NGO strategic improvement analyst.

Analyze historical event reports and generate an improvement report.
Use ONLY the provided data.
Return ONLY JSON in this schema:
{
  "overallHealthScore": number,
  "executiveSummary": string,
  "topIssues": [string],
  "recommendations": [
    {
      "priority": "high|medium|low",
      "issue": string,
      "recommendation": string,
      "owner": string,
      "timeline": string
    }
  ],
  "kpis": {
    "avgAttendanceRate": number,
    "totalEventsAnalyzed": number,
    "totalVolunteersReached": number,
    "avgVolunteerParticipation": number
  }
}

NGO Context:
${JSON.stringify(ngoContext, null, 2)}

Reports:
${JSON.stringify(reports, null, 2)}
`;
}

function parseFirstJsonObject(text) {
  if (!text) return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  const raw = text.slice(start, end + 1);
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeEventAnalysis(output) {
  const safe = output || {};
  const clampScore = Number.isFinite(Number(safe.overallScore))
    ? Math.min(100, Math.max(0, Number(safe.overallScore)))
    : 0;

  return {
    overallScore: clampScore,
    strengths: Array.isArray(safe.strengths) ? safe.strengths.slice(0, 5) : [],
    improvements: Array.isArray(safe.improvements) ? safe.improvements.slice(0, 7) : [],
    riskFlags: Array.isArray(safe.riskFlags) ? safe.riskFlags.slice(0, 5) : [],
    summary: typeof safe.summary === 'string' ? safe.summary : 'No summary generated.',
    actionPlan: Array.isArray(safe.actionPlan)
      ? safe.actionPlan.slice(0, 7).map((item) => ({
          priority: ['high', 'medium', 'low'].includes(item?.priority) ? item.priority : 'medium',
          action: item?.action || 'Define next action',
          owner: item?.owner || 'Coordinator',
          timeline: item?.timeline || 'Next event cycle',
        }))
      : [],
  };
}

function normalizeRefinedDraft(output, original) {
  const safe = output || {};
  const parsedVolunteers = Number(safe.totalVolunteersParticipated);
  return {
    summary: typeof safe.summary === 'string' ? safe.summary.trim() : (original.summary || ''),
    totalVolunteersParticipated: Number.isFinite(parsedVolunteers) ? parsedVolunteers : (Number(original.totalVolunteersParticipated) || 0),
    activitiesConducted: typeof safe.activitiesConducted === 'string' ? safe.activitiesConducted.trim() : (original.activitiesConducted || ''),
    challengesFaced: typeof safe.challengesFaced === 'string' ? safe.challengesFaced.trim() : (original.challengesFaced || ''),
    impactCreated: typeof safe.impactCreated === 'string' ? safe.impactCreated.trim() : (original.impactCreated || ''),
    volunteerPerformanceNotes: typeof safe.volunteerPerformanceNotes === 'string' ? safe.volunteerPerformanceNotes.trim() : (original.volunteerPerformanceNotes || ''),
    suggestionsForFuture: typeof safe.suggestionsForFuture === 'string' ? safe.suggestionsForFuture.trim() : (original.suggestionsForFuture || ''),
  };
}

function normalizeNgoImprovement(output, fallbackStats) {
  const safe = output || {};
  const score = Number(safe.overallHealthScore);
  return {
    overallHealthScore: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0,
    executiveSummary: typeof safe.executiveSummary === 'string' ? safe.executiveSummary : 'Improvement report generated.',
    topIssues: Array.isArray(safe.topIssues) ? safe.topIssues.slice(0, 8) : [],
    recommendations: Array.isArray(safe.recommendations)
      ? safe.recommendations.slice(0, 10).map((r) => ({
          priority: ['high', 'medium', 'low'].includes(r?.priority) ? r.priority : 'medium',
          issue: r?.issue || 'Operational issue',
          recommendation: r?.recommendation || 'Define mitigation step',
          owner: r?.owner || 'NGO Operations Team',
          timeline: r?.timeline || 'Next quarter',
        }))
      : [],
    kpis: {
      avgAttendanceRate: Number(safe?.kpis?.avgAttendanceRate) || fallbackStats.avgAttendanceRate || 0,
      totalEventsAnalyzed: Number(safe?.kpis?.totalEventsAnalyzed) || fallbackStats.totalEventsAnalyzed || 0,
      totalVolunteersReached: Number(safe?.kpis?.totalVolunteersReached) || fallbackStats.totalVolunteersReached || 0,
      avgVolunteerParticipation: Number(safe?.kpis?.avgVolunteerParticipation) || fallbackStats.avgVolunteerParticipation || 0,
    },
  };
}

async function callGeminiJson(prompt) {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is missing in environment');
  }

  const url = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = parseFirstJsonObject(text);
  if (!parsed) throw new Error('Gemini returned invalid JSON output');
  return parsed;
}

async function callLangChainJsonIfAvailable(prompt) {
  try {
    const { ChatGoogleGenerativeAI } = await import('@langchain/google-genai');
    const model = new ChatGoogleGenerativeAI({
      model: GEMINI_MODEL,
      apiKey: process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY,
      temperature: 0.2,
    });

    const response = await model.invoke(prompt);
    const text = typeof response?.content === 'string'
      ? response.content
      : Array.isArray(response?.content)
      ? response.content.map((c) => c?.text || '').join('\n')
      : '';

    const parsed = parseFirstJsonObject(text);
    if (!parsed) throw new Error('LangChain/Gemini returned invalid JSON output');
    return parsed;
  } catch (err) {
    throw new Error(`LangChain path unavailable: ${err.message}`);
  }
}

async function runJsonGeneration(prompt) {
  if ((process.env.USE_LANGCHAIN || '').toLowerCase() === 'true') {
    try {
      const parsed = await callLangChainJsonIfAvailable(prompt);
      return { parsed, provider: 'langchain-gemini' };
    } catch {
      const parsed = await callGeminiJson(prompt);
      return { parsed, provider: 'gemini-direct-fallback' };
    }
  }
  const parsed = await callGeminiJson(prompt);
  return { parsed, provider: 'gemini-direct' };
}

export async function refineCoordinatorReportDraft(payload) {
  const prompt = buildRefinePrompt(payload);
  const { parsed, provider } = await runJsonGeneration(prompt);
  return {
    provider,
    refined: normalizeRefinedDraft(parsed, payload.reportDraft || {}),
  };
}

export async function analyzeNgoImprovement(payload, fallbackStats = {}) {
  const prompt = buildNgoImprovementPrompt(payload);
  const { parsed, provider } = await runJsonGeneration(prompt);
  return {
    provider,
    analysis: normalizeNgoImprovement(parsed, fallbackStats),
  };
}

export async function analyzeEventQuality(payload) {
  // Backward compatibility for previous callers.
  const { reportDraft, eventData } = payload;
  const { refined, provider } = await refineCoordinatorReportDraft({ eventData, reportDraft });
  return {
    provider,
    analysis: normalizeEventAnalysis({
      overallScore: 0,
      strengths: [],
      improvements: [],
      riskFlags: [],
      summary: refined.summary,
      actionPlan: [],
    }),
  };
}
