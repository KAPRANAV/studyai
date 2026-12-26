const { groq, GROQ_MODEL } = require('../config/groq');
const Document = require('../models/Document');
const SmartNote = require('../models/SmartNote');
const Quiz = require('../models/Quiz');
const ChatHistory = require('../models/ChatHistory');
const FlashcardSet = require('../models/Flashcard');
const { parseAIJson, validateObjectId } = require('../utils/helpers');
const {
  generateNotesPrompt,
  generateQuizPrompt,
  generateChatPrompt,
  generateFlashcardsPrompt,
  generateSummaryPrompt,
} = require('../utils/prompts');

const MAX_CHAT_MESSAGE_LENGTH = 2000;
const MAX_STORED_CHAT_MESSAGES = 100;

const fetchDocument = async (docId, userId) => {
  if (!validateObjectId(docId)) return null;
  return Document.findOne({ _id: docId, userId });
};

const callGroq = async (messages, { temperature = 0.7, maxTokens = 4096 } = {}) => {
  if (!groq) {
    const err = new Error('AI service is not configured. Please set GROQ_API_KEY in server/.env.');
    err.statusCode = 503;
    throw err;
  }

  let completion;
  try {
    completion = await groq.chat.completions.create({
      messages,
      model: GROQ_MODEL,
      temperature,
      max_tokens: maxTokens,
    });
  } catch (apiErr) {
    const status = apiErr?.status;
    const errCode = apiErr?.error?.error?.code;

    if (status === 401 || status === 403 || errCode === 'invalid_api_key') {
      const err = new Error(
        'AI service authentication failed (invalid or expired GROQ_API_KEY). Update GROQ_API_KEY in server/.env and restart the server.'
      );
      err.statusCode = 503;
      throw err;
    }
    if (status === 429) {
      const err = new Error('AI rate limit reached. Please wait a moment and try again.');
      err.statusCode = 429;
      throw err;
    }
    if (status === 404 || errCode === 'model_not_found' || errCode === 'model_decommissioned') {
      const err = new Error(
        `Configured AI model (${GROQ_MODEL}) is unavailable. Update GROQ_MODEL in server/.env.`
      );
      err.statusCode = 502;
      throw err;
    }

    const err = new Error('AI service failed to respond. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  const text = completion.choices[0]?.message?.content;
  if (!text) {
    const err = new Error('AI did not return a valid response. Please try again.');
    err.statusCode = 502;
    throw err;
  }
  return text;
};

const ensureValidDocId = (req, res) => {
  if (!validateObjectId(req.params.docId)) {
    res.status(400).json({ success: false, message: 'Invalid document ID.' });
    return false;
  }
  return true;
};

const generateNotes = async (req, res, next) => {
  try {
    const { docId } = req.params;
    const document = await fetchDocument(docId, req.user.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const responseText = await callGroq(generateNotesPrompt(document.content), { temperature: 0.5 });
    const parsed = parseAIJson(responseText);
    if (!parsed || !parsed.tldr || !Array.isArray(parsed.sections)) {
      return res.status(502).json({
        success: false,
        message: 'Failed to parse AI response into structured notes. Please try again.',
      });
    }

    const smartNote = await SmartNote.findOneAndUpdate(
      { documentId: docId, userId: req.user.id },
      {
        userId: req.user.id,
        documentId: docId,
        tldr: String(parsed.tldr),
        sections: parsed.sections.map((s) => ({
          heading: String(s.heading || 'Section'),
          bullets: Array.isArray(s.bullets) ? s.bullets.map(String) : [],
          keyTerms: Array.isArray(s.keyTerms) ? s.keyTerms.map(String) : [],
        })),
        generatedAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, smartNote, notes: smartNote });
  } catch (error) {
    next(error);
  }
};

const generateQuiz = async (req, res, next) => {
  try {
    const { docId } = req.params;
    const { numQuestions } = req.body;

    const document = await fetchDocument(docId, req.user.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const parsedCount = Number(numQuestions);
    const questionCount = Number.isFinite(parsedCount) && parsedCount > 0
      ? Math.min(Math.floor(parsedCount), 20)
      : 10;

    const responseText = await callGroq(
      generateQuizPrompt(document.content, questionCount),
      { temperature: 0.5 }
    );

    const parsed = parseAIJson(responseText);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return res.status(502).json({
        success: false,
        message: 'Failed to parse AI response into quiz questions. Please try again.',
      });
    }

    const questions = parsed
      .filter(
        (q) =>
          q?.question &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          typeof q.correctIndex === 'number'
      )
      .map((q) => ({
        question: String(q.question),
        options: q.options.slice(0, 4).map(String),
        correctIndex: Math.max(0, Math.min(3, Math.floor(q.correctIndex))),
        explanation: String(q.explanation || ''),
      }));

    if (questions.length === 0) {
      return res.status(502).json({
        success: false,
        message: 'AI response did not contain valid quiz questions. Please try again.',
      });
    }

    const quiz = await Quiz.create({
      userId: req.user.id,
      documentId: docId,
      questions,
    });

    res.status(200).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

const chat = async (req, res, next) => {
  try {
    const { docId } = req.params;
    const { message } = req.body;

    if (typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide a message.' });
    }

    const trimmedMsg = message.trim();
    if (trimmedMsg.length > MAX_CHAT_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Message must be under ${MAX_CHAT_MESSAGE_LENGTH} characters.`,
      });
    }

    const document = await fetchDocument(docId, req.user.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    let chatHistory = await ChatHistory.findOne({ documentId: docId, userId: req.user.id });
    if (!chatHistory) {
      chatHistory = new ChatHistory({
        userId: req.user.id,
        documentId: docId,
        messages: [],
      });
    }

    const recentHistory = chatHistory.messages.slice(-20);
    const assistantMessage = await callGroq(
      generateChatPrompt(document.content, recentHistory, trimmedMsg),
      { temperature: 0.7, maxTokens: 2048 }
    );

    chatHistory.messages.push(
      { role: 'user', content: trimmedMsg },
      { role: 'assistant', content: assistantMessage }
    );
    if (chatHistory.messages.length > MAX_STORED_CHAT_MESSAGES) {
      chatHistory.messages = chatHistory.messages.slice(-MAX_STORED_CHAT_MESSAGES);
    }
    await chatHistory.save();

    res.status(200).json({
      success: true,
      response: assistantMessage,
      chatHistory: {
        id: chatHistory._id,
        messageCount: chatHistory.messages.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

const generateFlashcards = async (req, res, next) => {
  try {
    const { docId } = req.params;
    const document = await fetchDocument(docId, req.user.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const responseText = await callGroq(
      generateFlashcardsPrompt(document.content),
      { temperature: 0.6 }
    );

    const parsed = parseAIJson(responseText);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return res.status(502).json({
        success: false,
        message: 'Failed to parse AI response into flashcards. Please try again.',
      });
    }

    const flashcards = parsed
      .filter((card) => card?.front && card?.back)
      .map((card) => ({ front: String(card.front), back: String(card.back) }));

    if (flashcards.length === 0) {
      return res.status(502).json({
        success: false,
        message: 'AI response did not contain valid flashcards. Please try again.',
      });
    }

    const flashcardSet = await FlashcardSet.findOneAndUpdate(
      { documentId: docId, userId: req.user.id },
      {
        userId: req.user.id,
        documentId: docId,
        cards: flashcards,
        generatedAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      flashcards: flashcardSet.cards,
      documentId: docId,
    });
  } catch (error) {
    next(error);
  }
};

const generateSummary = async (req, res, next) => {
  try {
    const { docId } = req.params;
    const document = await fetchDocument(docId, req.user.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const summary = await callGroq(generateSummaryPrompt(document.content), {
      temperature: 0.3,
      maxTokens: 1024,
    });

    document.summary = summary;
    await document.save();

    res.status(200).json({ success: true, summary, documentId: docId });
  } catch (error) {
    next(error);
  }
};

const getNotes = async (req, res, next) => {
  try {
    if (!ensureValidDocId(req, res)) return;
    const note = await SmartNote.findOne({ documentId: req.params.docId, userId: req.user.id });
    res.json({ success: true, notes: note || null });
  } catch (error) {
    next(error);
  }
};

const getFlashcards = async (req, res, next) => {
  try {
    if (!ensureValidDocId(req, res)) return;
    const flashcardSet = await FlashcardSet.findOne({
      documentId: req.params.docId,
      userId: req.user.id,
    });
    res.json({ success: true, flashcards: flashcardSet ? flashcardSet.cards : null });
  } catch (error) {
    next(error);
  }
};

const getChatHistory = async (req, res, next) => {
  try {
    if (!ensureValidDocId(req, res)) return;
    const chatHistory = await ChatHistory.findOne({
      documentId: req.params.docId,
      userId: req.user.id,
    });
    res.json({ success: true, messages: chatHistory ? chatHistory.messages : [] });
  } catch (error) {
    next(error);
  }
};

const getLatestQuiz = async (req, res, next) => {
  try {
    if (!ensureValidDocId(req, res)) return;
    const quiz = await Quiz.findOne({
      documentId: req.params.docId,
      userId: req.user.id,
    }).sort('-createdAt');
    res.json({ success: true, quiz: quiz || null });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateNotes,
  getNotes,
  generateQuiz,
  getLatestQuiz,
  chat,
  getChatHistory,
  generateFlashcards,
  getFlashcards,
  generateSummary,
};
