const express = require('express')
const router = express.Router()

const Admin_Middleware = require('../admin/Admin_Middleware')
const { addProduct, getAll_Products, Delete_Product } = require('./Products_Controller')
const validations_products = require('./validations_products')

const rate_limit = require('../RateLimiting/OverallRatelimiting')
router.use(rate_limit)
router.post('/add', validations_products, Admin_Middleware, addProduct)
// 401 - Authentication required , 
// 403 - Admin access required ,
// 400 - please provide all the required field , validations error 
// 201 - Product added successfully
// 500 - Failed to add product

router.get('/Get_Products', Admin_Middleware, getAll_Products)

const { getIndividual_Products } = require('./Products_Controller')
router.get('/Get_Products/:id', Admin_Middleware, getIndividual_Products)

const { Get_Watchlist_Products } = require('./Products_Controller')
router.post('/Get_Watchlist_Products', Get_Watchlist_Products)

const { Update_Products_By_admin } = require('./Products_Controller')
router.patch('/Update_Data_Products/:id', Update_Products_By_admin)
router.delete('/Delete_Product/:id', Admin_Middleware, Delete_Product)
module.exports = router
