const Groq = require('groq-sdk');

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) {
  console.warn('Warning: GROQ_API_KEY is not set. AI endpoints will return 503.');
}

const groq = apiKey ? new Groq({ apiKey }) : null;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';

module.exports = { groq, GROQ_MODEL };
