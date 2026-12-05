/**
 * @fileoverview Express REST API and hybrid conversation engine for the Emperor Norton chatbot.
 * Combines a deterministic regex/keyword rule engine with an optional, question-gated
 * GroqCloud LLM extension for open-ended historical enquiries.
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {
  predefinedResponses,
  defaultSuggestions,
  contextualSuggestions
} = require('./responses');

const app = express();
app.use(cors());
app.use(express.json());

const GROQ_HOST = ['api', 'groq', 'com'].join('.');
const GROQ_API_URL = `https://${GROQ_HOST}/openai/v1/chat/completions`;
const GROQ_MODEL = 'openai/gpt-oss-120b';


/**
 * @typedef {object} ChatRequestPayload
 * @property {string} [message=''] User message text.
 * @property {string} [userName='Citizen'] User's declared display name.
 * @property {string} [courtTitle=''] Optional royal title built in Settings.
 * @property {number} [imperialFavour=50] Current favour rating (0-100).
 * @property {number} [nortonDollars=0] Current Norton Dollar balance.
 */

/**
 * @typedef {object} ChatResponsePayload
 * @property {string} reply Emperor Norton's in-character response.
 * @property {number} imperialFavour Updated favour rating clamped between 0 and 100.
 * @property {number} nortonDollars Updated Norton Dollar balance.
 * @property {boolean} banished Whether the user is currently banished from court.
 * @property {string[]} suggestions Up to three follow-up prompt suggestions.
 * @property {string|null} [videoId] Optional YouTube video ID for the reply.
 * @property {{id: string, alt: string, caption: string}|null} [image] Optional response image metadata.
 */

/**
 * Matches a keyword as a whole word, ignoring case and escaping regex characters.
 * @param {string} text Message text to search.
 * @param {string} keyword Keyword or phrase to find.
 * @returns {boolean} Whether the text contains the keyword.
 */
function matchesKeyword(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

/**
 * Selects up to three follow-up suggestions for the message's topic, or the defaults.
 * @param {string} message Message used to determine the topic.
 * @returns {string[]} Suggested follow-up prompts.
 */
function getSuggestions(message) {
  const topic = contextualSuggestions.find((suggestionSet) =>
    suggestionSet.keywords.some((keyword) => matchesKeyword(message, keyword))
  );
  return (topic?.prompts || defaultSuggestions).slice(0, 3);
}

/**
 * Queries GroqCloud to generate a theatrical, historically grounded reply for open-ended
 * questions that do not match the deterministic rule set.
 * @param {string} question Isolated user question containing '?'.
 * @param {string} fullTitle User's full titled name (e.g., "Protector of the Bay Bridge Alice").
 * @param {number} imperialFavour Current Imperial Favour score (0-100).
 * @returns {Promise<string|null>} Generated in-character reply, or null if unavailable/failed.
 */
async function fetchGroqReply(question, fullTitle, imperialFavour) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const moodTier =
    imperialFavour >= 75
      ? 'warm, magnanimous, and delighted with this loyal citizen'
      : imperialFavour <= 30
      ? 'haughty, impatient, and easily irritated'
      : 'dignified, eccentric, and regally theatrical';

  const systemPrompt = [
    'You are Joshua Abraham Norton (Emperor Norton I, self-proclaimed Emperor of these United States and Protector of Mexico) holding court in 1870s San Francisco.',
    `Address the speaker as "${fullTitle}".`,
    `Your current disposition toward them is ${moodTier} (Imperial Favour: ${imperialFavour}/100).`,
    'Answer their historical or general question in character with Victorian flair, dry wit, and historical accuracy where relevant.',
    'Keep your reply concise (2-3 sentences max) and never break character or mention being an AI.'
  ].join(' ');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question }
        ],
        temperature: 0.7,
        max_tokens: 800,
        reasoning_effort: 'low'
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      console.warn(`GroqCloud API returned status ${response.status}; falling back.`);
      return null;
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    return content || null;
  } catch (error) {
    console.warn('GroqCloud request failed; using deterministic fallback:', error.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Reports whether the Express service is running.
 * @route GET /
 * @param {import('express').Request} req Express request object.
 * @param {import('express').Response} res Express response object.
 * @returns {void}
 */
app.get('/', (req, res) => {
  res.json({ status: 'online' });
});

/**
 * Returns the starter prompts shown before the first chat reply.
 * @route GET /api/suggestions
 * @param {import('express').Request} req Express request object.
 * @param {import('express').Response} res Express response object.
 * @returns {void}
 */
app.get('/api/suggestions', (req, res) => {
  res.json({ suggestions: defaultSuggestions.slice(0, 3) });
});

/**
 * Processes a chat message and returns the reply, updated game state, and suggestions.
 * @route POST /api/chat
 * @param {import('express').Request<{}, ChatResponsePayload, ChatRequestPayload>} req Request body.
 * @param {import('express').Response<ChatResponsePayload>} res JSON response.
 * @returns {Promise<void>}
 */
app.post('/api/chat', async (req, res) => {
  const {
    message: rawMessage ='',
    userName = 'Citizen',
    courtTitle = '',
    imperialFavour = 50,
    nortonDollars = 0
  } = req.body;

  const message = String(rawMessage).slice(0, 300);

  const fullTitle = courtTitle ? `${courtTitle} ${userName}` : userName;
  let updatedFavour = imperialFavour;
  let updatedDollars = nortonDollars;

  if (updatedFavour <= 0) {
    return res.json({
      reply: `Silence! You are BANISHED from the Empire, ${fullTitle}. Pay $30 Norton Dollars for a Royal Pardon or reset your audience.`,
      imperialFavour: 0,
      nortonDollars: updatedDollars,
      banished: true,
      suggestions: []
    });
  }

  const match = predefinedResponses.find((entry) =>
    entry.keywords.some((word) => matchesKeyword(message, word))
  );

  if (match) {
    updatedFavour = Math.max(0, Math.min(100, updatedFavour + (match.favourChange || 0)));
    updatedDollars = Math.max(0, updatedDollars + (match.dollarChange || 0));

    if (updatedFavour === 0) {
      const banishedReply = `${match.reply} ENOUGH! Your Imperial Favour has fallen to zero. You are hereby BANISHED from San Francisco!`.replaceAll('{name}', fullTitle);
      return res.json({
        reply: banishedReply,
        imperialFavour: 0,
        nortonDollars: updatedDollars,
        banished: true,
        suggestions: []
      });
    }

    let chosenReply = match.reply;
    if (updatedFavour >= 75 && match.highFavourReply) {
      chosenReply = match.highFavourReply;
    } else if (updatedFavour <= 30 && match.lowFavourReply) {
      chosenReply = match.lowFavourReply;
    }

    chosenReply = chosenReply.replaceAll('{name}', fullTitle);

    return res.json({
      reply: chosenReply,
      imperialFavour: updatedFavour,
      nortonDollars: updatedDollars,
      banished: false,
      suggestions: getSuggestions(message),
      videoId: match.videoId || null,
      image: match.image || null
    });
  }

  // LLM extension: only invoked for unmatched open-ended questions ('?')
  if (message.includes('?')) {
    const groqReply = await fetchGroqReply(message.trim(), fullTitle, updatedFavour);
    if (groqReply) {
      return res.json({
        reply: groqReply,
        imperialFavour: updatedFavour,
        nortonDollars: updatedDollars,
        banished: false,
        suggestions: getSuggestions(message)
      });
    }
  }

  const fallbackReply =
    updatedFavour >= 75
      ? `An intriguing thought, dear ${fullTitle}, though the Royal Archives hold no decree on "${message}". Ask me of the Bay Bridge, Congress, or my noble hounds!`
      : updatedFavour <= 30
      ? `The Emperor grows weary of riddles like "${message}", ${fullTitle}. Speak plainly or risk banishment.`
      : `The Emperor is... UNSURE of what to say in response to "${message}", ${fullTitle}. Try asking about the Bay Bridge, Congress, or Queen Victoria!`;

  res.json({
    reply: fallbackReply,
    imperialFavour: updatedFavour,
    nortonDollars: updatedDollars,
    banished: false,
    suggestions: getSuggestions(message)
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
