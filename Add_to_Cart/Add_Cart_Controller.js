const Cart = require("./Add_Cart_model")
const Add_Cart_Controller = async (req, res) => {
    try {
        const { userId, productId, quantity = 1 } = req.body;

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({
                userId,
                items: [{ productId, quantity }],
            });
        } else {
            const item = cart.items.find(
                (item) => item.productId.toString() === productId
            );

            if (item) {
                item.quantity += quantity;
            } else {
                cart.items.push({ productId, quantity });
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