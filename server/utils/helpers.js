const mongoose = require('mongoose');

const parseAIJson = (text) => {
  if (!text || typeof text !== 'string') return null;

  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fall through to bracket slicing
  }

  const candidates = [
    [cleaned.indexOf('['), cleaned.lastIndexOf(']')],
    [cleaned.indexOf('{'), cleaned.lastIndexOf('}')],
  ];

  // Try whichever opening delimiter appears first
  candidates.sort((a, b) => {
    if (a[0] === -1) return 1;
    if (b[0] === -1) return -1;
    return a[0] - b[0];
  });

  for (const [start, end] of candidates) {
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        // Try next candidate
      }
    }
  }

  return null;
};

const truncateContent = (content, maxChars = 6000) => {
  if (!content || typeof content !== 'string') return '';
  if (content.length <= maxChars) return content;
  return content.slice(0, maxChars) + '... [content truncated]';
};

const validateObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const sanitizeFilename = (name) => {
  const fallback = 'document.pdf';
  if (!name || typeof name !== 'string') return fallback;
  const cleaned = name
    .replace(/[\r\n"\\/]+/g, '_')
    .replace(/[^\x20-\x7E]/g, '_')
    .trim();
  return cleaned || fallback;
};

const cleanExtractedText = (text) => {
  if (!text || typeof text !== 'string') return '';

  let cleaned = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Remove standalone page number patterns
  cleaned = cleaned.replace(/^\s*[-–—]?\s*(?:page\s*)?\d+(?:\s*(?:of|\/)\s*\d+)?\s*[-–—]?\s*$/gim, '');

  // Remove repeated headers/footers appearing 3+ times
  const lines = cleaned.split('\n');
  const lineCounts = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 3 && trimmed.length < 100) {
      lineCounts[trimmed] = (lineCounts[trimmed] || 0) + 1;
    }
  }
  const repeatedLines = new Set(
    Object.entries(lineCounts)
      .filter(([, count]) => count >= 3)
      .map(([line]) => line)
  );
  cleaned = lines.filter((line) => !repeatedLines.has(line.trim())).join('\n');

  // Fix hyphenated line breaks and wrapped paragraph lines
  cleaned = cleaned.replace(/-\n(\S)/g, '$1');
  cleaned = cleaned.replace(/([^\n.!?:;])\n([a-z])/g, '$1 $2');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  cleaned = cleaned.replace(/[ \t]+/g, ' ');

  return cleaned
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
    .trim();
};

module.exports = {
  parseAIJson,
  truncateContent,
  validateObjectId,
  sanitizeFilename,
  cleanExtractedText,
};
