const Joi = require('joi');

const Validation_helpcenter = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required().trim(),
    email: Joi.string().email().required().trim(),
    subject: Joi.string().min(3).max(100).required().trim(),
    message: Joi.string().min(10).max(1000).required().trim()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Support Contact Validation Error: Please provide valid details (Message min 10 chars).'
    });
  }
  next();
};

module.exports = Validation_helpcenter;
