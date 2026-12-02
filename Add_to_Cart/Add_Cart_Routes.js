const express = require("express");
const CartSchema = require("./Add_Cart_model");
const validateCartData = require("./Add_Cart_Validation");
const Add_Cart_Controller = require("./Add_Cart_Controller");
const Admin_Middleware = require("../admin/Admin_Middleware");
const mongoose = require("mongoose");
const productId = require("../Database_Models/product")
const router = express.Router();

router.post("/cart", validateCartData, Add_Cart_Controller);

router.get("/cart/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        console.log("User id : ", userId);

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const cart = await CartSchema.findOne({ userId })
            .populate("items.productId");
        console.log("Cart : ", cart);
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

router.delete("/cart/:userId/:productId", async (req, res) => {
    try {
        const { userId, productId } = req.params;

        if (
            !mongoose.isValidObjectId(userId) ||
            !mongoose.isValidObjectId(productId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID or product ID",
            });
        }

        const cart = await CartSchema.findOneAndUpdate(
            {
                userId,
                "items.productId": productId,
            },
            {
                $pull: {
                    items: { productId },
                },
            },
            { new: true }
        );

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart or product not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Product removed from cart successfully",
            data: cart,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

router.patch("/cart/:userId/:productId", async (req, res) => {
    try {
        const { userId, productId } = req.params;
        const { quantity } = req.body;

        if (
            !mongoose.isValidObjectId(userId) ||
            !mongoose.isValidObjectId(productId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID or product ID",
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer",
            });
        }

        const cart = await CartSchema.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        const item = cart.items.find(
            (item) => item.productId.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart",
            });
        }

        item.quantity = quantity;
        await cart.save();

        res.status(200).json({
            success: true,
            message: "Quantity updated successfully",
            data: cart,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});


module.exports = router;