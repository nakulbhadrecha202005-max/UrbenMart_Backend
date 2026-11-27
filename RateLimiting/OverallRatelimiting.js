const rateLimit = require("express-rate-limit");
const rate_limiting = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100000, // Maximum 100 requests from one IP
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    },
    standardHeaders: true,
    legacyHeaders: false
})
module.exports = rate_limiting;