const Joi = require("joi");

const Order_Validation = Joi.object({
    userId: Joi.string().required(),

    userEmail: Joi.string().email().required(),

    productId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),

    quantity: Joi.number()
        .integer()
        .min(1)
        .required(),

    size: Joi.string().trim().allow("", null).optional(),

    Address: Joi.object({
        street: Joi.string().trim().required(),
        city: Joi.string().trim().required(),
        state: Joi.string().trim().required(),
        country: Joi.string().trim().required(),

        pincode: Joi.string()
            .pattern(/^[1-9][0-9]{5}$/)
            .required(),

        mobileNo: Joi.string()
            .pattern(/^[6-9][0-9]{9}$/)
            .required(),
    }).required(),

    paymentType: Joi.string()
        .valid("COD", "UPI")
        .default("COD"),

    paymentStatus: Joi.string()
        .valid("Pending", "Paid", "Failed", "Refund Initiated")
        .optional(),

    orderStatus: Joi.string()
        .valid("Placed", "Confirmed", "Shipped", "Delivered", "Cancelled")
        .optional(),

    // Calculated server-side, so optional in request body
    totalAmount: Joi.number()
        .min(0)
        .optional(),

    // Correct Joi syntax supporting both camelCase and snake_case payload keys
    razorpayOrderId: Joi.string().optional(),
    razorpayPaymentId: Joi.string().optional(),
    razorpay_order_id: Joi.string().optional(),
    razorpay_payment_id: Joi.string().optional(),
    razorpay_signature: Joi.string().optional(),
});

const Validate_Order = (req, res, next) => {
    const { error, value } = Order_Validation.validate(req.body, {
        abortEarly: false,
        convert: true,
    });

    if (error) {
        return res.status(400).json({
            success: false,
            message: "Order validation failed",
            errors: error.details.map((detail) => ({
                field: detail.path.join("."),
                message: detail.message,
            })),
        });
    }

    req.body = value;
    next();
};

module.exports = Validate_Order;