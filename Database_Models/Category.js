const mongoose = require('mongoose');
const Category = new mongoose.Schema(
  {
    Categories_name: {
      type: String,
      required: true,
      unique: true
    },

    Brand_Name: {
      type: String,
      required: true
    }
  }, {
  timestamps: true
}
)

const Category_Model = mongoose.model("Category_manage_admin", Category)

module.exports = Category_Model;