const Products = require("../Database_Models/product");

const addProduct = async (req, res) => {
    try {
        const {
            title,
            Description,
            price,
            discountPrice,
            category,
            brand,
            stock,
            images
        } = req.body;

        // Basic validation
        if (!title || !Description || !price || !category || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required product fields"
            });
        }

        const newProduct = await Products.create({
            title,
            Description,
            price,
            discountPrice,
            category,
            brand,
            stock,
            images
        });

        return res.status(201).json({
            success: true,
            message: "Product added successfully",
            product: newProduct
        });

    } catch (error) {
        console.error("Add Product Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add product"
        });
    }
};

const getAll_Products = async (req, res) => {

    try {
        // fetching from URL
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        // const search = req.query;
        // console.log(search)

        const skip = (page - 1) * limit;

        // //search
        // const searchQuery = search
        //     ? {
        //         $or: [
        //             { title: { $regex: search, $options: "i" } },
        //             { Description: { $regex: search, $options: "i" } },
        //             { category: { $regex: search, $options: "i" } },
        //             { brand: { $regex: search, $options: "i" } }
        //         ]
        //     }
        //     : {};

        const Products_list = await Products.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
        // console.log(Products_list[0].images);
        const total_Products = await Products.countDocuments();

        const Total_pages = Math.ceil(total_Products / limit);

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            data: Products_list,
            pagination: {
                currentPage: page,
                limit: limit,
                totalProducts: total_Products,
                totalPages: Total_pages
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to get products",
            error: error.message
        });
    }
}

const getIndividual_Products = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required."
            });
        }
        const Products_list = await Products.find({ _id: id });
        return res.status(200).json({
            success: true,
            message: "Product Fetch successfully.",
            data: Products_list
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
            error: err.message
        })
    }
}

const Update_Products_By_admin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required."
            });
        }

        const updatedProduct = await Products.findByIdAndUpdate(
            id,
            req.body,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            data: updatedProduct
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
            error: error.message
        })
    }
}

const Get_Watchlist_Products = async (req, res) => {
    try {
        const { productIds } = req.body;

        const products = await Products.find({
            _id: { $in: productIds }
        });

        res.status(200).json({
            success: true,
            message: "Watchlist products fetched successfully",
            data: products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const Delete_Product = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Deleting product with ID:", id);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required."
            });
        }
        const deletedProduct = await Products.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

module.exports = {
    addProduct, getAll_Products, Update_Products_By_admin, getIndividual_Products, Get_Watchlist_Products,Delete_Product
};


// 401 Authentication required
// 403 Admin access required
// 201 Product added successfully
// 400 Please provide all required product fields
// 500 Failed to add product
