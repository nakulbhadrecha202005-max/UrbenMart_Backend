const mongoose = require('mongoose')

const Wishlists_Users = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Products'
  }]
})

module.exports = mongoose.model('Wishlists_Users', Wishlists_Users)
