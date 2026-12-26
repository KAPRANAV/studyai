const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const { validateObjectId } = require('../utils/helpers');

const submitQuiz = async (req, res, next) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !validateObjectId(quizId)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid quiz ID.' });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Please provide an answers array.' });
    }

    const quiz = await Quiz.findOne({ _id: quizId, userId: req.user.id });
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found.' });
    }

    const total = quiz.questions.length;
    const sanitizedAnswers = quiz.questions.map((_, i) =>
      typeof answers[i] === 'number' ? answers[i] : -1
    );

    let score = 0;
    for (let i = 0; i < total; i++) {
      if (sanitizedAnswers[i] === quiz.questions[i].correctIndex) score++;
    }

    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    quiz.attempts.push({
      score,
      total,
      percentage,
      answers: sanitizedAnswers,
      takenAt: new Date(),
    });
    await quiz.save();

    await Progress.findOneAndUpdate(
      { userId: req.user.id },
      {
        $push: {
          quizScores: {
            documentId: quiz.documentId,
            score,
            total,
            date: new Date(),
          },
        },
      },
      { upsert: true }
    );

    res.status(200).json({
      success: true,
      result: {
        score,
        total,
        percentage,
        answers: sanitizedAnswers,
        questions: quiz.questions,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getQuizHistory = async (req, res, next) => {
  try {
    const { docId } = req.params;
    if (!validateObjectId(docId)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const quizzes = await Quiz.find({ documentId: docId, userId: req.user.id })
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitQuiz, getQuizHistory };
