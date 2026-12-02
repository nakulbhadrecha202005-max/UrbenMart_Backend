const SuperAdmin_controller = require('./SuperAdmin_controller')
const Admin_Middleware = require('./Admin_Middleware')
const { Controller_login } = require('../auth/Controller_Login')
const routes = require('express').Router()

// routes.get('/', (req, res, next) => res.send('Controller'))
routes.post('/upload_category', Admin_Middleware, (req, res) => {
    res.send("Upload Category");
});

routes.get('/All_Categories', Admin_Middleware, (req, res) => {
    res.send("All Categories");
});

routes.put('/Update_Category', Admin_Middleware, (req, res) => {
    res.send("Update Category");
});

routes.delete('/Delete_Category', Admin_Middleware, (req, res) => {
    res.send("Delete Category");
});

routes.post('/Upload_products', Admin_Middleware, (req, res) => {
    res.send("Upload Products");
});

routes.get('/All_Products', Admin_Middleware, (req, res) => {
    res.send("All Products");
});

routes.put('/Update_Product', Admin_Middleware, (req, res) => {
    res.send("Update Product");
});

routes.delete('/Delete_Product', Admin_Middleware, (req, res) => {
    res.send("Delete Product");
});



module.exports = routes
