const express = require("express");
const router = express.Router();
const Order = require("./Order_Model");
const mongoose = require("mongoose");
const Validate_Order = require("./Order_Validations");
// POST: Place a new order
router.post("/Confirm_order", Validate_Order, async (req, res) => {
    try {
        const { productId, quantity, size, Address, paymentType, totalAmount } = req.body;
        console.log(req.user);
        const savedOrder = await Order.create({
            userId: req.user._id,
            userEmail: req.user.email,
            productId,
            quantity,
            size: size || null,
            Address,
            paymentType: paymentType || "COD",
            totalAmount,
        });

        console.log(savedOrder);
        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: savedOrder,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});
// GET: Find all orders
router.get("/Confirm_order", async (req, res) => {
    try {
        const orders = await Order.find();
        res.status(200).json({
            success: true,
            message: "Orders fetched successfully",
            data: orders,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});
// GET: Find one order by ID
router.get("/Confirm_order/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }
        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }
        res.status(200).json({
            success: true,
            message: "Order fetched successfully",
            data: order,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});
// PUT: Update an order by ID
router.put("/Confirm_order/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }
        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );
        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }
        res.status(200).json({
            success: true,
            message: "Order updated successfully",
            data: updatedOrder,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});
// DELETE: Delete an order by ID
router.delete("/Confirm_order/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }
        const deletedOrder = await Order.findByIdAndDelete(id);
        if (!deletedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }
        res.status(200).json({
            success: true,
            message: "Order deleted successfully",
            data: deletedOrder,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});
module.exports = router;