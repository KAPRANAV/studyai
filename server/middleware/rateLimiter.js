const rateLimit = require('express-rate-limit');

const createLimiter = (max, message) =>
  rateLimit({
    windowMs: 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });

const aiRateLimiter = createLimiter(
  15,
  'Too many AI requests. Please wait a minute and try again.'
);

const authRateLimiter = createLimiter(
  15,
  'Too many authentication attempts. Please wait a minute and try again.'
);

module.exports = aiRateLimiter;
module.exports.aiRateLimiter = aiRateLimiter;
module.exports.authRateLimiter = authRateLimiter;
