const pdfParse = require('pdf-parse');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const SmartNote = require('../models/SmartNote');
const Quiz = require('../models/Quiz');
const ChatHistory = require('../models/ChatHistory');
const FlashcardSet = require('../models/Flashcard');
const Progress = require('../models/Progress');
const { validateObjectId, sanitizeFilename, cleanExtractedText } = require('../utils/helpers');

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file.',
      });
    }

    let pdfData;
    try {
      pdfData = await pdfParse(req.file.buffer);
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Failed to parse PDF. The file may be corrupted or password-protected.',
      });
    }

    const cleanedText = cleanExtractedText(pdfData.text);
    if (!cleanedText) {
      return res.status(400).json({
        success: false,
        message: 'The PDF appears to be empty or contains only images (no extractable text).',
      });
    }

    const safeFileName = sanitizeFilename(req.file.originalname);
    const document = await Document.create({
      userId: req.user.id,
      title: safeFileName.replace(/\.pdf$/i, '') || 'Untitled Document',
      content: cleanedText,
      rawPdf: req.file.buffer.toString('base64'),
      fileName: safeFileName,
      fileSize: req.file.size,
      pageCount: pdfData.numpages,
    });

    await Progress.findOneAndUpdate(
      { userId: req.user.id },
      { $inc: { totalDocuments: 1 } },
      { upsert: true }
    );

    const responseDoc = document.toObject();
    delete responseDoc.rawPdf;
    delete responseDoc.content;

    res.status(201).json({ success: true, document: responseDoc });
  } catch (error) {
    next(error);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ userId: req.user.id })
      .select('-content -rawPdf')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
};

const getDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const document = await Document.findOne({ _id: id, userId: req.user.id })
      .select('-rawPdf')
      .lean();

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    res.status(200).json({ success: true, document });
  } catch (error) {
    next(error);
  }
};

const getDocumentFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const document = await Document.findOne({ _id: id, userId: req.user.id })
      .select('rawPdf fileName')
      .lean();

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    if (!document.rawPdf) {
      return res.status(404).json({
        success: false,
        message: 'PDF file data not available for this document.',
      });
    }

    const pdfBuffer = Buffer.from(document.rawPdf, 'base64');
    const safeName = sanitizeFilename(document.fileName);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${safeName}"`,
      'Content-Length': pdfBuffer.length,
      'X-Content-Type-Options': 'nosniff',
    });

    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const document = await Document.findOne({ _id: id, userId: req.user.id });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    await Promise.allSettled([
      SmartNote.deleteMany({ documentId: id, userId: req.user.id }),
      Quiz.deleteMany({ documentId: id, userId: req.user.id }),
      ChatHistory.deleteMany({ documentId: id, userId: req.user.id }),
      FlashcardSet.deleteMany({ documentId: id, userId: req.user.id }),
      Progress.updateOne(
        { userId: req.user.id },
        {
          $pull: { quizScores: { documentId: new mongoose.Types.ObjectId(id) } },
          $inc: { totalDocuments: -1 },
        }
      ),
    ]);

    await Progress.updateOne(
      { userId: req.user.id, totalDocuments: { $lt: 0 } },
      { $set: { totalDocuments: 0 } }
    );

    await document.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Document and all associated data deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocument,
  getDocumentFile,
  deleteDocument,
};
