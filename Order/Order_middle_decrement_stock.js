const Products = require("../Database_Models/product");
const Order = require("./Order_Model");

const reduceStock = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId || !quantity) {
            return res.status(400).json({
                success: false,
                message: "Product ID and quantity are required"
            });
        }

        // Find the product
        const product = await Products.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check if stock is sufficient
        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient stock! Only ${product.stock} items available.`
            });
        }

        // Reduce stock and save
        product.stock -= Number(quantity);
        await product.save();

        // Pass control to the next middleware/route handler
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = reduceStock;