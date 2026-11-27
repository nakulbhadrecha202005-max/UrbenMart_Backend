const express = require('express')
const app = express()
app.use(express.json())

const session = require('express-session')
app.use(session({
  secret: 'keyboard cat', // secret password
  resave: false, // session regenerate or resave
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 6000000 }
}))

// convert incomming request of data into JSON object so that req.body can understand
const body_parser = require('body-parser')
app.use(body_parser.json())

// importing the connection
const Connection_DB = require('./ConfigDB/DBConnection')
Connection_DB()

const cors = require('cors')
app.use(cors({
  origin: 'https://urben-mart.vercel.app',
  origin: 'http://localhost:3000',
  credentials: true
}))

// login
const Login_User = require('./auth/Router_Login')
app.use('/auth', Login_User)

// cookie parser for authentication
const cookieParser = require('cookie-parser')
app.use(cookieParser())

// admin Endpoints
const Routes_catogory = require('./Category/Routes_category')
const SuperAdmin = require('./admin/SuperAdmin_Routes')
const Routes_helpcenter = require('./HelpCenter/Routes_helpcenter')
app.use('/admin_managements', Routes_catogory)
app.use('/Super_admin', SuperAdmin)
app.use('/help_center', Routes_helpcenter)

// check authentication endpoint
const checkAuth = require('./auth/Check_Authentication')
app.get('/check_authentication', checkAuth)
const logout = require('./auth/logout')
app.post('/logout', logout)
// admin POST Products
const Products = require('./Products/Prducts_Routes')
app.use('/Products', Products)

const cart = require('./Add_to_Cart/Add_Cart_Routes')
app.use('/Add_To_Cart', cart)

// Order Management
const OrderManagement = require('./Order/Order_Routes')
app.use('/Order', OrderManagement)

app.get('/', (req, res) => {
  res.send('Shree Ganeshay Namah Server Running.....')
})

const PORT = 5000
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`)
})

// 200 OK → Request successful.
// 201 Created → New data/resource created successfully.
// 204 No Content → Success, but nothing to return.
// 400 Bad Request → Client sent invalid data.
// 401 Unauthorized → Login/authentication required.
// 403 Forbidden → Logged in, but no permission.
// 404 Not Found → Resource or route doesn't exist.
// 409 Conflict → Data conflict (e.g., email already exists).
// 422 Unprocessable Entity → Data format is valid but validation failed.
// 429 Too Many Requests → Too many requests sent.
// 500 Internal Server Error → Server-side error.
// 502 Bad Gateway → Server got an invalid response from another server.
// 503 Service Unavailable → Server temporarily unavailable.
