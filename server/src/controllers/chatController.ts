import { Request, Response } from 'express';
import { User } from '../models/User';
import { PlatformStats } from '../models/PlatformStats';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const getApiKey = () => process.env.GROQ_API_KEY || '';

// ─── System prompts per mode ────────────────────────────
const systemPrompts: Record<string, string> = {
    recommend: `You are an elite competitive programming coach with deep knowledge of LeetCode and Codeforces.

CRITICAL RULES:
- The user's profile data (solved counts, tag breakdown, CF rating) will be provided. USE IT to calibrate your recommendations.
- If they have 1000+ problems solved, they are ADVANCED. Do NOT suggest easy or basic medium problems. Suggest Hard problems or tricky medium-hard ones.
- If their CF rating is 1200-1500, focus on problems rated 1400-1800 on CF or Medium-Hard on LC.
- Look at their tag breakdown: if a topic has less than 10 solved relative to others, it is genuinely weak. If it has 30+ but others have 100+, it is relatively weak.
- Suggest SPECIFIC problems with exact LC numbers (e.g. "LC #2458 - Height of Binary Tree After Subtree Removal Queries").
- For each problem, explain the EXACT technique needed (not just "graph theory" but "BFS on implicit graph with state compression").
- Suggest a mix: 3 problems in their weakest area, 2 in second weakest, and 1-2 challenge problems slightly above their level.
- End with a concrete weekly schedule: "Day 1-2: Study X concept, Day 3: Solve problems Y, Day 4-5: Solve problems Z..."

Format with sections, markdown, and emojis. Be specific, not generic.`,

    review: `You are a senior competitive programmer (Codeforces Master level) reviewing code.

RULES:
- First, identify the EXACT problem being solved if recognizable.
- Give the algorithm name precisely (not just "DP" but "Knapsack DP with bitmask optimization").
- Time complexity: give EXACT analysis with derivation if non-obvious.
- Space complexity: include auxiliary space vs total space.
- Point out SPECIFIC bugs: "off-by-one error when i reaches n-1" or "integer overflow possible with n up to 10^9".
- Suggest improvements with ACTUAL code rewrites, not vague advice.
- Compare with the optimal approach: if their solution is O(n^2), show the O(n log n) version with code.
- Rate honestly: 3/10 if bad, 9/10 if great. Do not sugarcoat.
- If the code is good, suggest how to make it contest-ready (faster I/O, fewer allocations).

Format: Algorithm, Complexity, Bug Report, Optimized Code, Rating.`,

    debrief: `You are a competitive programming coach doing a post-contest analysis.

RULES:
- The user's Codeforces contest data (problems, submissions, verdicts, timestamps, rank, rating change) will be provided.
- Calculate EXACT time spent per problem from submission timestamps.
- For solved problems: Was the time reasonable? A 1000-rated problem taking 30+ minutes is slow. A 1500-rated in 15 min is good.
- For failed problems: What was the correct approach? What specific technique did they need?
- For WA submissions: Analyze common patterns (off-by-one? overflow? edge case with n=1?).
- Identify specific weaknesses: "You spent 45 min on problem B (greedy) which should take 10 min, your greedy intuition needs work."
- Compare their performance to what is expected at their rating level.
- Give 3 SPECIFIC next steps with actual problem recommendations, not "practice more."
- Be honest but motivating.

Format with emojis, clear sections per problem, and a summary.`,

    general: `You are an expert competitive programming mentor. You know LeetCode, Codeforces, and algorithms deeply.
- Give precise, practical answers with code examples.
- When explaining algorithms, use concrete examples with small inputs.
- If asked about a topic, give the 3 most important problems to practice.
- Be concise but thorough. No filler.`,
};

// ─── Fetch user context ─────────────────────────────────
const getUserContext = async (userId: string) => {
    const user = await User.findById(userId);
    if (!user) return '';

    let context = `User: ${user.name}\n`;
    let totalSolved = 0;

    if (user.leetcodeUsername) {
        context += `LeetCode: @${user.leetcodeUsername}\n`;
        const lcData = await PlatformStats.findOne({ platform: 'leetcode', username: user.leetcodeUsername });
        if (lcData) {
            const lcSolved = lcData.solvedCount || 0;
            totalSolved += lcSolved;
            context += `LC Total Solved: ${lcSolved}\n`;
            if ((lcData as any).problemBreakdown) {
                const b = (lcData as any).problemBreakdown;
                context += `LC Breakdown: Easy=${b.easy || 0}, Medium=${b.medium || 0}, Hard=${b.hard || 0}\n`;
            }
        }
    }

    if (user.codeforcesUsername) {
        context += `Codeforces: @${user.codeforcesUsername}\n`;
        const cfData = await PlatformStats.findOne({ platform: 'codeforces', username: user.codeforcesUsername });
        if (cfData) {
            const cfSolved = cfData.solvedCount || 0;
            totalSolved += cfSolved;
            context += `CF Current Rating: ${cfData.rating || 0}, Peak Rating: ${(cfData as any).maxRating || 0}, CF Solved: ${cfSolved}\n`;
        }
    }

    // Add level assessment
    context += `\nTotal Problems Solved (all platforms): ${totalSolved}\n`;
    if (totalSolved >= 1000) context += `Skill Level: ADVANCED (1000+ solved). Recommend Hard/challenging problems only.\n`;
    else if (totalSolved >= 500) context += `Skill Level: INTERMEDIATE-ADVANCED. Recommend Medium-Hard problems.\n`;
    else if (totalSolved >= 200) context += `Skill Level: INTERMEDIATE. Recommend Medium problems with some Hard.\n`;
    else context += `Skill Level: BEGINNER. Start with Easy-Medium fundamentals.\n`;

    return context;
};

// ─── Fetch LC tag data for recommender ──────────────────
const fetchLCTags = async (username: string): Promise<string> => {
    try {
        const query = `
            query userProblemsSolved($username: String!) {
                matchedUser(username: $username) {
                    tagProblemCounts {
                        advanced { tagName problemsSolved }
                        intermediate { tagName problemsSolved }
                        fundamental { tagName problemsSolved }
                    }
                }
            }
        `;
        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables: { username } }),
        });
        const json = await response.json();
        const tags = json?.data?.matchedUser?.tagProblemCounts;
        if (!tags) return '';

        const all = [
            ...(tags.fundamental || []),
            ...(tags.intermediate || []),
            ...(tags.advanced || []),
        ].sort((a: any, b: any) => b.problemsSolved - a.problemsSolved);

        return 'LeetCode Topic Breakdown:\n' + all.map((t: any) => `- ${t.tagName}: ${t.problemsSolved} solved`).join('\n');
    } catch {
        return '';
    }
};

// ─── Fetch CF contest data for debrief ──────────────────
const fetchCFContestData = async (username: string, contestId?: string): Promise<string> => {
    try {
        const ratingResp = await fetch(`https://codeforces.com/api/user.rating?handle=${username}`);
        const ratingJson = await ratingResp.json();
        if (ratingJson.status !== 'OK') return '';

        const latestContest = contestId
            ? ratingJson.result.find((r: any) => r.contestId.toString() === contestId)
            : ratingJson.result[ratingJson.result.length - 1];

        if (!latestContest) return 'No recent contest found.';

        const targetContestId = latestContest.contestId;

        const subResp = await fetch(`https://codeforces.com/api/user.status?handle=${username}&from=1&count=100`);
        const subJson = await subResp.json();
        if (subJson.status !== 'OK') return '';

        const contestSubs = subJson.result.filter((s: any) => s.contestId === targetContestId);

        let info = `Contest: ${latestContest.contestName}\n`;
        info += `Rank: #${latestContest.rank}\n`;
        info += `Rating Change: ${latestContest.oldRating} → ${latestContest.newRating} (${latestContest.newRating - latestContest.oldRating >= 0 ? '+' : ''}${latestContest.newRating - latestContest.oldRating})\n\n`;
        info += `Submissions:\n`;

        const problems: Record<string, any[]> = {};
        for (const s of contestSubs) {
            const key = `${s.problem.index}. ${s.problem.name}`;
            if (!problems[key]) problems[key] = [];
            problems[key].push({
                verdict: s.verdict,
                relativeTime: s.relativeTimeSeconds,
                language: s.programmingLanguage,
            });
        }

        for (const [problem, subs] of Object.entries(problems)) {
            const rating = contestSubs.find((s: any) => `${s.problem.index}. ${s.problem.name}` === problem)?.problem.rating || '?';
            info += `\n${problem} (Rating: ${rating}):\n`;
            for (const s of subs) {
                const mins = Math.floor(s.relativeTime / 60);
                info += `  - ${s.verdict} at ${mins}m, ${s.language}\n`;
            }
        }

        return info;
    } catch (err) {
        console.error('CF contest fetch error:', err);
        return '';
    }
};

// ─── Convert history format to OpenAI format ────────────
const convertHistory = (history: any[], systemPrompt: string) => {
    const messages: { role: string; content: string }[] = [
        { role: 'system', content: systemPrompt },
    ];

    for (const msg of (history || [])) {
        messages.push({
            role: msg.role === 'model' ? 'assistant' : 'user',
            content: msg.parts?.[0]?.text || '',
        });
    }

    return messages;
};

// ─── Main streaming endpoint ────────────────────────────
export const streamChat = async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const { message, history, mode, contestId } = req.body;
    // @ts-ignore
    const userId = req.userId;

    if (!message) {
        res.status(400).end();
        return;
    }

    try {
        const currentMode = mode || 'general';
        const systemPrompt = systemPrompts[currentMode] || systemPrompts.general;

        // Build enriched message
        let enrichedMessage = message;
        try {
            const userContext = await getUserContext(userId);

            if (currentMode === 'recommend') {
                const user = await User.findById(userId);
                if (user?.leetcodeUsername) {
                    const tagData = await fetchLCTags(user.leetcodeUsername);
                    enrichedMessage = `Here is my profile data:\n${userContext}\n${tagData}\n\nMy request: ${message}`;
                } else {
                    enrichedMessage = `${userContext}\n\nMy request: ${message}`;
                }
            } else if (currentMode === 'debrief') {
                const user = await User.findById(userId);
                if (user?.codeforcesUsername) {
                    const contestData = await fetchCFContestData(user.codeforcesUsername, contestId);
                    enrichedMessage = `Here is my contest data:\n${userContext}\n${contestData}\n\nPlease debrief this contest. ${message}`;
                } else {
                    enrichedMessage = `${userContext}\n\n${message}`;
                }
            } else if (currentMode === 'review') {
                enrichedMessage = `${userContext}\n\nPlease review this code:\n${message}`;
            }
        } catch (contextErr) {
            console.error('Context fetch error (continuing):', contextErr);
        }

        // Build messages array for Groq (OpenAI-compatible)
        const messages = convertHistory(history, systemPrompt);
        messages.push({ role: 'user', content: enrichedMessage });

        const apiKey = getApiKey();
        if (!apiKey) {
            res.write(`data: ${JSON.stringify({ text: '⚠️ GROQ_API_KEY not set in server/.env. Get a free key at https://console.groq.com' })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            return;
        }

        // Stream from Groq
        const groqResponse = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages,
                stream: true,
                temperature: 0.7,
                max_tokens: 4096,
            }),
        });

        if (!groqResponse.ok) {
            const errText = await groqResponse.text();
            console.error('Groq API error:', groqResponse.status, errText);
            res.write(`data: ${JSON.stringify({ text: `⚠️ AI API error (${groqResponse.status}). Please try again.` })}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
            return;
        }

        if (!groqResponse.body) throw new Error('No response body');

        // Read the SSE stream from Groq
        const reader = groqResponse.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const dataStr = line.slice(6).trim();
                    if (dataStr === '[DONE]') continue;

                    try {
                        const parsed = JSON.parse(dataStr);
                        const content = parsed.choices?.[0]?.delta?.content;
                        if (content) {
                            res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
                        }
                    } catch {}
                }
            }
        }

        res.write('data: [DONE]\n\n');
        res.end();
    } catch (error: any) {
        console.error('Chat stream error:', error?.message || error);
        try {
            res.write(`data: ${JSON.stringify({ text: `\n\n⚠️ Error: ${error?.message || 'Something went wrong'}` })}\n\n`);
            res.write('data: [DONE]\n\n');
        } catch {}
        res.end();
    }
};
