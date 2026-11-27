const HELP_TOPICS = [
    { id: 1, title: 'Frequently Asked Questions', icon: 'quiz', desc: 'Find quick answers to common questions about orders, products, and services.' },
    { id: 2, title: 'How to Place an Order', icon: 'shopping_bag', desc: 'Step-by-step guidance on selecting products and completing your purchase.' },
    { id: 3, title: 'Payment & Refunds', icon: 'payments', desc: 'Learn about accepted payment methods, refund processing, and billing options.' },
    { id: 4, title: 'Shipping & Delivery', icon: 'local_shipping', desc: 'Track your package, check delivery timelines, and understand shipping policies.' },
    { id: 5, title: 'Account & Login Help', icon: 'manage_accounts', desc: 'Reset your password, update profile settings, and manage account security.' },
    { id: 6, title: 'Contact Support', icon: 'support_agent', desc: 'Get in touch with our dedicated customer care team for direct assistance.' },
    { id: 7, title: 'Terms & Conditions', icon: 'gavel', desc: 'Review legal terms, store guidelines, and user agreement details.' },
    { id: 8, title: 'Privacy Policy', icon: 'security', desc: 'Understand how we protect, store, and manage your personal information.' }
];

const Controller_getHelpTopics = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            data: HELP_TOPICS
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};

const Controller_submitContactSupport = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        console.log("Support Ticket Received:", { name, email, subject, message });

        return res.status(201).json({
            success: true,
            message: "Thank you for contacting support! Our team will respond shortly.",
            ticket: { name, email, subject, createdAt: new Date() }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};

module.exports = { Controller_getHelpTopics, Controller_submitContactSupport };
