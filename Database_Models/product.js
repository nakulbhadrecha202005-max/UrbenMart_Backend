const mongoose = require('mongoose')
const product = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    Description: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true
    },
    discountPrice: {
      type: Number,
      default: 0
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    brand: {
      type: String,
      trim: true
    },
    stock: {
      type: Number,
      required: true,
      default: 0
    },

    images: [
      {
        url: {
          type: String,
          required: true,
          trim: true
        },
        public_id: {
          type: String,
          required: true,
          trim: true
        }
      }
    ],

    rating: {
      type: Number,
      default: 0
    },
    Number_of_Reviews: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
)
module.exports = mongoose.model('Products', product)
