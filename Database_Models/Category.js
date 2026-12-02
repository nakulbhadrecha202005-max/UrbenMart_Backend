const mongoose = require('mongoose')
const Category = new mongoose.Schema(
  {
    Categories_name: {
      type: String,
      required: true

    },

    Brand_Name: {
      type: String,
      required: true
    },

    categoryType: {
      type: String,
      enum: ['clothing', 'footware', 'others'],
      required: true
    }
  }, {
    timestamps: true
  }
)

const Category_Model = mongoose.model('category_manage_admins', Category)

module.exports = Category_Model
