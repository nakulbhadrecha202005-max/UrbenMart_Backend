const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User ID is required"],
        },

        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Products",
                    required: [true, "Product ID is required"],
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: [1, "Quantity must be at least 1"],
                    default: 1,
                },

                size: {
                    type: String,
                    trim: true,
                    default: null,
                },
            },
        ],
    },
    { timestamps: true }
);

// One cart per user
CartSchema.index({ userId: 1 }, { unique: true });

module.exports = mongoose.model("Cart", CartSchema);