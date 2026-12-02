const express = require("express");
const router = express.Router();
const Order = require("./Order_Model");
const mongoose = require("mongoose");
const Validate_Order = require("./Order_Validations");
const jwt = require("jsonwebtoken");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const Product = require("../Database_Models/product");
const Products = require("../Database_Models/product"); // Adjust path as needed

const reduceStock = require("./Order_middle_decrement_stock");

const checkAuth = (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Not authenticated"
        });
    }

    try {
        const user = jwt.verify(token, "Nakul_Ecommerce");

        // Attach authenticated user to request
        req.user = user;

        console.log("Authenticated User:", req.user);

        // Continue to the next middleware/controller
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

function requireAdmin(req, res, next) {
    if (req.user?.role !== "admin" && req.user?.role !== "super_admin") {
        return res.status(403).json({ success: false, message: "Admin access required" });
    }
    next();
}

function isSizeRequiredProduct(productDoc) {
    if (!productDoc) return false;
    if (Array.isArray(productDoc.sizes) && productDoc.sizes.length > 0) return true;
    const categoryLower = productDoc.category ? productDoc.category.toLowerCase().trim() : "";
    return (
        categoryLower === "cloths" ||
        categoryLower === "clothes" ||
        categoryLower === "clothing" ||
        categoryLower === "fashion" ||
        categoryLower === "apparel" ||
        categoryLower === "footware" ||
        categoryLower === "footwear" ||
        categoryLower.includes("cloth") ||
        categoryLower.includes("fashion") ||
        categoryLower.includes("apparel") ||
        categoryLower.includes("footw")
    );
}

const Attach_Authenticated_User = (req, res, next) => {
    if (!req.user?._id || !req.user?.email) {
        return res.status(401).json({
            success: false,
            message: "Authenticated user ID and email are required",
        });
    }

    req.body.userId = String(req.user._id);
    req.body.userEmail = req.user.email;

    next();
};



// POST: Place a new order (authenticated users)
// userId is taken from the authenticated JWT token — NOT from the request body
router.post(
    "/Confirm_order",
    checkAuth,
    Attach_Authenticated_User,
    Validate_Order,
    reduceStock,
    async (req, res) => {
        try {
            const {
                productId,
                quantity,
                size,
                Address,
                paymentType,
                totalAmount,
            } = req.body;

            // This route is only for COD
            if (paymentType && paymentType !== "COD") {
                return res.status(400).json({
                    success: false,
                    message: "UPI orders must use Razorpay verification",
                });
            }

            // Verify size requirement based on product category
            const productDoc = await Product.findById(productId);
            const isSizeCategory = isSizeRequiredProduct(productDoc);

            if (isSizeCategory && (!size || !String(size).trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a size for clothing and footwear products before placing your order.",
                });
            }

            const savedOrder = await Order.create({
                userId: req.user._id,
                userEmail: req.user.email,

                productId,
                quantity,
                size: isSizeCategory ? String(size).trim() : null,
                Address,

                paymentType: "COD",
                paymentStatus: "Pending",
                orderStatus: "Placed",

                totalAmount,
            });

            await savedOrder.populate("userId", "email");

            return res.status(201).json({
                success: true,
                message: "COD order placed successfully",
                data: savedOrder,
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }
);

// GET: Find all orders — admin only
router.get("/Confirm_order", checkAuth, requireAdmin, async (req, res) => {
    try {
        const orders = await Order.find().populate("userId", "email").populate("productId", "title price");

        return res.status(200).json({
            success: true,
            message: "Orders fetched successfully",
            data: orders,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// GET: Find orders for the current logged-in user
router.get("/Confirm_order/user/me", checkAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const orders = await Order.find({ userId }).populate("productId", "title price images");

        return res.status(200).json({
            success: true,
            message: "User orders fetched successfully",
            data: orders,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// GET: Find one order by ID (admin, or the owner)
router.get("/Confirm_order/:id", checkAuth, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }
        const order = await Order.findById(id).populate("userId", "email").populate("productId", "title price images");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        const isAdmin = req.user?.role === "admin" || req.user?.role === "super_admin";
        if (!isAdmin && String(order.userId?._id || order.userId) !== String(req.user._id)) {
            return res.status(403).json({ success: false, message: "Access denied" });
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

// PUT: Admin-only full update of an order (Handles stock adjustments if quantity changes)
router.put("/Confirm_order/:id", checkAuth, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid Order ID" });
        }

        const existingOrder = await Order.findById(id);
        if (!existingOrder) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // If quantity changed, adjust product stock
        if (req.body.quantity && req.body.quantity !== existingOrder.quantity) {
            const qtyDiff = req.body.quantity - existingOrder.quantity; // positive if increased, negative if decreased

            const product = await Products.findById(existingOrder.productId);
            if (product) {
                if (qtyDiff > 0 && product.stock < qtyDiff) {
                    return res.status(400).json({ success: false, message: `Insufficient stock. Only ${product.stock} left.` });
                }
                product.stock -= qtyDiff; // Subtract if increased, add back if decreased
                await product.save();
            }
        }

        const updatedOrder = await Order.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            message: "Order updated successfully",
            data: updatedOrder,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// PATCH: Customer-controlled update — Restores stock if cancelled
router.patch("/Confirm_order/:id/customer", checkAuth, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid Order ID" });
        }

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        if (String(order.userId) !== String(req.user._id)) {
            return res.status(403).json({ success: false, message: "You can only modify your own orders" });
        }

        const { Address, orderStatus } = req.body;
        const updates = {};

        if (Address) {
            const nonEditableStatuses = ["Shipped", "Delivered", "Cancelled"];
            if (nonEditableStatuses.includes(order.orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot update address once the order is ${order.orderStatus}`,
                });
            }
            updates.Address = Address;
        }

        // Handle cancellation & restore stock
        if (orderStatus === "Cancelled" && order.orderStatus !== "Cancelled") {
            const cancellableStatuses = ["Placed", "Confirmed"];
            if (!cancellableStatuses.includes(order.orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: `Order cannot be cancelled once it is ${order.orderStatus}`,
                });
            }
            updates.orderStatus = "Cancelled";

            // Restore product stock back
            await Products.findByIdAndUpdate(order.productId, {
                $inc: { stock: order.quantity }
            });

            if (order.paymentType !== "COD" && order.paymentStatus === "Paid") {
                updates.paymentStatus = "Refund Initiated";
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: "No valid fields to update" });
        }

        const updatedOrder = await Order.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

        res.status(200).json({
            success: true,
            message: "Order updated successfully",
            data: updatedOrder,
            refundInitiated: updates.paymentStatus === "Refund Initiated",
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// DELETE: Admin Delete — Restores stock if order wasn't already cancelled
router.delete("/Confirm_order/:id", checkAuth, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid Order ID" });
        }

        const deletedOrder = await Order.findByIdAndDelete(id);

        if (!deletedOrder) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // If the order was active (not cancelled), return the stock back to the product
        if (deletedOrder.orderStatus !== "Cancelled") {
            await Products.findByIdAndUpdate(deletedOrder.productId, {
                $inc: { stock: deletedOrder.quantity }
            });
        }

        res.status(200).json({
            success: true,
            message: "Order deleted and stock adjusted successfully",
            data: deletedOrder,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post(
    "/orders",
    checkAuth,
    Attach_Authenticated_User,
    async (req, res) => {
        try {
            const {
                productId,
                quantity,
                totalAmount: customTotalAmount,
                isCartCheckout,
            } = req.body;

            console.log("Received Order Data:", req.body);

            if (!productId) {
                return res.status(400).json({
                    success: false,
                    message: "Product ID is missing",
                });
            }

            const parsedQuantity = Number(quantity);

            if (
                !Number.isInteger(parsedQuantity) ||
                parsedQuantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid quantity",
                    receivedQuantity: quantity,
                });
            }

            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found",
                });
            }

            const price =
                product.discountPrice > 0
                    ? product.discountPrice
                    : product.price;

            const totalAmount = price * parsedQuantity;
            const parsedCustomTotal = Number(customTotalAmount);
            const useCustomTotal =
                (Boolean(isCartCheckout) || customTotalAmount !== undefined) &&
                Number.isFinite(parsedCustomTotal) &&
                parsedCustomTotal > 0;
            const finalTotalAmount = useCustomTotal ? parsedCustomTotal : totalAmount;

            const razorpay = new Razorpay({
                key_id: "rzp_test_TuYz1KFMlFyQPa",
                key_secret: "jamUSvUBpFYKzYED36DJSH6B",
            });
            const razorpayOrder = await razorpay.orders.create({
                amount: Math.round(finalTotalAmount * 100),
                currency: "INR",
                receipt: crypto.randomBytes(10).toString("hex"),
                notes: {
                    userId: req.user._id.toString(),
                    productId: product._id.toString(),
                    quantity: parsedQuantity.toString(),
                    isCartCheckout: isCartCheckout || useCustomTotal ? "true" : "false",
                },
            });

            return res.status(201).json({
                success: true,
                data: razorpayOrder,
            });

        } catch (error) {
            console.error("Razorpay Error:", error);

            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }
);

router.post(
    "/verify",
    checkAuth,
    Attach_Authenticated_User,
    Validate_Order,
    async (req, res) => {
        try {
            const {
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,

                productId,
                quantity,
                size,
                Address,
            } = req.body;

            // 1. Verify signature
            const sign =
                razorpay_order_id + "|" + razorpay_payment_id;

            const expectedSign = crypto
                .createHmac(
                    "sha256",
                    "jamUSvUBpFYKzYED36DJSH6B"
                )
                .update(sign)
                .digest("hex");

            const expectedBuffer = Buffer.from(expectedSign);
            const receivedBuffer = Buffer.from(
                razorpay_signature || ""
            );

            if (
                expectedBuffer.length !== receivedBuffer.length ||
                !crypto.timingSafeEqual(
                    expectedBuffer,
                    receivedBuffer
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment signature",
                });
            }

            const razorpay = new Razorpay({
                key_id: "rzp_test_TuYz1KFMlFyQPa",
                key_secret: "jamUSvUBpFYKzYED36DJSH6B",
            });
            // 2. Fetch Razorpay order and payment
            const razorpayOrder =
                await razorpay.orders.fetch(razorpay_order_id);

            const payment =
                await razorpay.payments.fetch(razorpay_payment_id);

            // 3. Verify ownership
            if (
                razorpayOrder.notes?.userId !==
                req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized payment order",
                });
            }

            // 4. Check payment status and order ID
            if (
                payment.order_id !== razorpay_order_id ||
                payment.status !== "captured"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Payment is not captured",
                });
            }

            const isCartCheckout = razorpayOrder.notes?.isCartCheckout === "true";

            // 5. Verify product and quantity (single-product checkout)
            if (
                !isCartCheckout &&
                (razorpayOrder.notes?.productId !== productId ||
                Number(razorpayOrder.notes?.quantity) !== quantity)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Product or quantity mismatch",
                });
            }

            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found",
                });
            }

            const price =
                product.discountPrice > 0
                    ? product.discountPrice
                    : product.price;

            const totalAmount = price * quantity;
            const expectedAmount = Math.round(totalAmount * 100);

            // 6. Verify amount
            if (isCartCheckout) {
                if (
                    razorpayOrder.amount !== payment.amount ||
                    payment.amount < expectedAmount
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Payment amount mismatch",
                    });
                }
            } else if (
                razorpayOrder.amount !== expectedAmount ||
                payment.amount !== expectedAmount
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Payment amount mismatch",
                });
            }

            // 7. Prevent duplicate order insertion
            const existingOrder = await Order.findOne(
                isCartCheckout
                    ? { razorpayPaymentId: razorpay_payment_id, productId }
                    : { razorpayPaymentId: razorpay_payment_id }
            );

            if (existingOrder) {
                return res.status(200).json({
                    success: true,
                    message: "Order already exists",
                    data: existingOrder,
                });
            }

            // Verify size requirement based on product category
            const isUpiSizeCategory = isSizeRequiredProduct(product);

            if (isUpiSizeCategory && (!size || !String(size).trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a size for clothing and footwear products before placing your order.",
                });
            }

            // 8. Insert verified order into MongoDB
            const savedOrder = await Order.create({
                userId: req.user._id,
                userEmail: req.user.email,

                productId,
                quantity,
                size: isUpiSizeCategory ? String(size).trim() : null,
                Address,

                paymentType: "UPI",
                paymentStatus: "Paid",
                orderStatus: "Placed",

                totalAmount,

                razorpayOrderId: razorpay_order_id,
                razorpayPaymentId: razorpay_payment_id,
            });

            await savedOrder.populate("userId", "email");

            return res.status(201).json({
                success: true,
                message: "Payment verified and order placed successfully",
                data: savedOrder,
            });

        } catch (error) {
            console.error("Payment verification error:", error);

            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }
);

module.exports = router;