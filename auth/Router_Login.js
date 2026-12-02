const { Controller_login, Controller_signup } = require('./Controller_Login')
const { Validation_Login, Validation_Signup} = require('./Validation_Login')

const router_Login = require('express').Router()

router_Login.post('/login_user', Validation_Login, Controller_login)
router_Login.post('/signup_user', Validation_Signup, Controller_signup)

const { Controller_User_Update_Profile } = require('../admin/AllUser_Management')
router_Login.put('/Update_Profile', Controller_User_Update_Profile)
module.exports = router_Login
