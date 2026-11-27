const Joi = require("joi");

const validations_products = (req, res, next) => {

    const schema = Joi.object({
        title: Joi.string().trim().required(),

        Description: Joi.string().trim().required(),

        price: Joi.number().required(),

        discountPrice: Joi.number().min(0).default(0),

        category: Joi.string().trim().required(),

        brand: Joi.string().trim().allow(""),

        stock: Joi.number().integer().min(0).required(),

        images: Joi.array()
            .items(Joi.object({
                url: Joi.string().uri().required(),
                public_id: Joi.string().required()
            }))
            .default([]),

        rating: Joi.number()
            .min(0)
            .max(5)
            .default(0),

        Number_of_Reviews: Joi.number()
            .integer()
            .min(0)
            .default(0),

        isActive: Joi.boolean().default(false)
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    next();
};

module.exports = validations_products;
