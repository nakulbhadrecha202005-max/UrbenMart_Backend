const Joi = require('joi')
const Validation_Login = (req, res, next) => {

  // console.log(req.headers["x-screen-width"])
  // console.log(req.headers["x-screen-height"])
  // console.log(req.headers["x-os"])
  // console.log(req.headers["x-user-agent"])
  const schemas = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(20).required()
  })
  const { email, password } = req.body;
  const { error } = schemas.validate({
    email,
    password
  })
  if (error) {
    return res.status(400).json({ message: 'Bad Request Login Vaidation Error' })
  }
  next()
}

const Validation_Signup = (req, res, next) => {
  // console.log(req.body)
  console.log(req.headers["x-screen-width"])
  console.log(req.headers["x-screen-height"])
  console.log(req.headers["x-os"])
  console.log(req.headers["x-user-agent"])
  const schemas = Joi.object({
    user: Joi.string().min(3).max(20).required(),
    email: Joi.string().email().required(),
    mobile: Joi.string().min(10).max(10).required(),
    password: Joi.string().min(6).max(20).required(),
    confirmPassword: Joi.string().min(6).max(20).required()
  })

  const { error } = schemas.validate(req.body)
  if (error) {
    return res.status(400).json({ message: 'Bad Request Validation Error' })
  }
  next()
}
module.exports = { Validation_Login, Validation_Signup }
