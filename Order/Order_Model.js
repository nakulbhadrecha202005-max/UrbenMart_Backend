const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
            required: true
        },

        userEmail: {
            type: String,
            required: true,
        },

        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Products",
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        size: {
            type: String,
            default: null,
        },

        Address: {
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            country: { type: String, required: true },
            pincode: { type: String, required: true },
            mobileNo: { type: String, required: true },
        },

        paymentType: {
            type: String,
            enum: ["COD", "UPI"],
            default: "COD",
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed", "Refund Initiated"],
            default: "Pending",
        },

        orderStatus: {
            type: String,
            enum: [
                "Placed",
                "Confirmed",
                "Shipped",
                "Delivered",
                "Cancelled",
            ],
            default: "Placed",
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { timestamps: true }
);

const Order =
    mongoose.models.Order || mongoose.model("Order", OrderSchema);

module.exports = Order;