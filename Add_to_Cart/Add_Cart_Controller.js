const Cart = require("./Add_Cart_model")
const Add_Cart_Controller = async (req, res) => {
    try {
        const { userId, productId, quantity = 1, size = null } = req.body;
        const normalizedSize =
            typeof size === "string" && size.trim() ? size.trim() : null;

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({
                userId,
                items: [{ productId, quantity, size: normalizedSize }],
            });
        } else {
            const item = cart.items.find(
                (item) => item.productId.toString() === productId
            );

            if (item) {
                item.quantity += quantity;
                if (normalizedSize) {
                    item.size = normalizedSize;
                }
            } else {
                cart.items.push({ productId, quantity, size: normalizedSize });
            }
        }

        await cart.save();

        res.status(201).json({
            success: true,
            message: "Product added to cart",
            data: cart,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}
module.exports = Add_Cart_Controller;