const mongoose = require("mongoose");

function validateCartData(req, res, next) {
    const { userId, productId, quantity } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
    }

    if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid product ID",
        });
    }

    if (
        quantity !== undefined &&
        (!Number.isInteger(quantity) || quantity < 1)
    ) {
        return res.status(400).json({
            success: false,
            message: "Quantity must be a positive integer",
        });
    }

    next();
}

module.exports = validateCartData;