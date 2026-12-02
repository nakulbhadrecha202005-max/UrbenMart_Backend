const mongoose = require("mongoose");

function validateCartData(req, res, next) {
    const { userId, productId, quantity, size } = req.body;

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

    if (size !== undefined && size !== null && typeof size !== "string") {
        return res.status(400).json({
            success: false,
            message: "Size must be a valid string",
        });
    }

    next();
}

module.exports = validateCartData;