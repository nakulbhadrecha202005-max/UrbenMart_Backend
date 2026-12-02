const Joi = require('joi')

const Validation_category = (req, res, next) => {
  const { Categories_name, Brand_Name, categoryType } = req.body
  const schemas = Joi.object({
    Categories_name: Joi.string().min(2).max(40).required().trim(),
    Brand_Name: Joi.string().min(2).max(40).required().trim(),
    categoryType: Joi.string()
      .valid('clothing', 'footwear', 'other')
      .required()
  })
  const { error } = schemas.validate(req.body)
  if (error) {
    return res.status(400).json({
      message: 'Category Validation Error: Category Name and Brand Name must be between 3 and 40 characters'
    })
  }
  console.log('Validation Correct')
  next()
}

module.exports = Validation_category
