const Category_Model = require('../Database_Models/Category')
const Controller_category = async (req, res) => {
  try {
    const { Categories_name, Brand_Name } = req.body;
    const GetData = await Category_Model.findOne({ Categories_name, Brand_Name });
    if (GetData) {
      return res.status(409).json({ message: "Category already existed (duplilcate data)" })
    }
    const Add_Category = await Category_Model.create({
      Categories_name: req.body.Categories_name,
      Brand_Name: req.body.Brand_Name
    })
    if (!Add_Category) {
      return res.status(400).json({
        message: "Category not added",
      });
    }
    console.log("Categories Name", req.body.Categories_name)

    console.log("Brand Name", req.body.Brand_Name)

    return res.status(201).json({
      message: "Category added successfully",
      data: Add_Category
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message
    });
  }
}

const Controller_category_ReadData = async (req, res) => {
  try {
    const categories = await Category_Model.find();

    return res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};

const Controller_category_UpdateData = async (req, res) => {
  try {
    const { id } = req.params;
    const { Categories_name, Brand_Name } = req.body;

    const updatedCategory = await Category_Model.findByIdAndUpdate(
      id,
      { Categories_name, Brand_Name },
      { new: true, runValidators: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};

const Controller_category_DeleteData = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedCategory = await Category_Model.findByIdAndDelete(id);

    if (!deletedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: deletedCategory
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};

// const searchCategories = async (req, res) => {
//   try {
//     const { search = "" } = req.query;

//     if (!search.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Search query is required"
//       });
//     }

//     const categories = await Category_Model.find({
//       Categories_name: {
//         $regex: search,
//         $options: "i"
//       }
//     }).limit(20);

//     return res.status(200).json({
//       success: true,
//       data: categories
//     });

//   } catch (error) {
//     console.error(error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to search categories"
//     });
//   }
// };

module.exports = {
  Controller_category,
  Controller_category_ReadData,
  Controller_category_UpdateData,
  Controller_category_DeleteData,
}
