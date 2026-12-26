const Progress = require('../models/Progress');

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const startOfWeek = (date) => {
  const day = startOfDay(date);
  day.setDate(day.getDate() - day.getDay());
  return day.getTime();
};

const getProgress = async (req, res, next) => {
  try {
    let progress = await Progress.findOne({ userId: req.user.id });
    if (!progress) {
      progress = await Progress.create({ userId: req.user.id });
    }

    res.status(200).json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};

const recordSession = async (req, res, next) => {
  try {
    let progress = await Progress.findOne({ userId: req.user.id });
    if (!progress) {
      progress = new Progress({ userId: req.user.id });
    }

    progress.totalSessions += 1;

    const now = new Date();
    const today = startOfDay(now);

    if (progress.lastActive) {
      const lastDate = new Date(progress.lastActive);
      const diffDays = Math.floor((today.getTime() - startOfDay(lastDate).getTime()) / 86400000);

      if (diffDays === 1) {
        progress.studyStreak += 1;
      } else if (diffDays > 1) {
        progress.studyStreak = 1;
      }

      if (startOfWeek(now) !== startOfWeek(lastDate)) {
        progress.weeklyStudyDays = [];
      }
    } else {
      progress.studyStreak = 1;
    }

    progress.lastActive = now;

    const dayOfWeek = now.getDay();
    if (!progress.weeklyStudyDays.includes(dayOfWeek)) {
      progress.weeklyStudyDays.push(dayOfWeek);
    }

    await progress.save();

    res.status(200).json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};

const resetProgress = async (req, res, next) => {
  try {
    await Progress.findOneAndDelete({ userId: req.user.id });
    res.status(200).json({
      success: true,
      message: 'Progress has been reset successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProgress, recordSession, resetProgress };
