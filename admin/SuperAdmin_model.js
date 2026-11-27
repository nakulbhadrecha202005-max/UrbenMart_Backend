const mongoose = require('mongoose')
const SuperAdmin_model = new mongoose.Schema(
  {
    user: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      default: 'admin',
      trim: true
    },
    mobilenumber: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true
  }
)

const User_model = mongoose.model('Super_Admin', SuperAdmin_model)

module.exports = User_model
