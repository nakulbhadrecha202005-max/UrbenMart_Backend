const mongoose = require('mongoose')
const User_Schemas = new mongoose.Schema(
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
    mobile: {
      type: String,
      trim: true,
      required: true
    },
    password: {
      type: String,
      required: true,
      trim: true
    },
    confirmPassword: {
      type: String,
      required: true,
      trim: true
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      trim: true
    }
  },
  {
    timestamps: true
  }
)

const User_model = mongoose.model('Users', User_Schemas)

module.exports = User_model
