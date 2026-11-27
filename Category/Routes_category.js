const Admin_Middleware = require('../admin/Admin_Middleware')
const Validation_catogory = require('./Validation_category')
const {Controller_category, Controller_category_ReadData, Controller_category_UpdateData, Controller_category_DeleteData} = require('./Controller_category')

const user_Model = require('../Database_Models/Users')
const { Validation_Login, Validation_Signup } = require('../auth/Validation_Login')
const {Controller_User_Create, Controller_User_Read, Controller_User_Update, Controller_User_Delete} = require('../admin/AllUser_Management')
const Routes_category = require('express').Router()

Routes_category.post('/Add_category', Admin_Middleware, Validation_catogory, Controller_category)
Routes_category.get('/Get_category', Admin_Middleware, Controller_category_ReadData)
Routes_category.put('/Update_category/:id', Admin_Middleware, Validation_catogory, Controller_category_UpdateData)
Routes_category.delete('/Delete_category/:id', Admin_Middleware, Controller_category_DeleteData)

Routes_category.post('/Add_User', Admin_Middleware, Controller_User_Create)

Routes_category.get('/Get_User', Admin_Middleware, Controller_User_Read)

Routes_category.put('/Update_User/:id', Admin_Middleware, Controller_User_Update)

Routes_category.delete('/Delete_User/:id', Admin_Middleware, Controller_User_Delete)

module.exports = Routes_category
