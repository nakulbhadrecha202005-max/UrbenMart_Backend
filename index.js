const express = require('express')
const app = express()
const nodemailer = require('nodemailer')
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
  // origin: 'https://urben-mart.vercel.app',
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

const router_Login = require('./auth/Router_Login')
app.use('/User_Profile', router_Login)

const UserModel = require("./Database_Models/Users");
const SuperAdminModel = require("./admin/SuperAdmin_model");
const jsonwebtoken = require("jsonwebtoken");
const bcrypt = require("bcrypt");

app.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;
      console.log(email);
        if (!email) {
            return res.status(400).json({
                message: "Please enter your email"
            });
        }

        // Check normal user/admin collection
        let account = await UserModel.findOne({ email });
        console.log(account);
        // If not found, check super admin collection
        if (!account) {
            account = await SuperAdminModel.findOne({ email });
        }
        console.log(account);
        if (!account) {
            return res.status(404).json({
                message: "Email address not found"
            });
      }
      const token = jsonwebtoken.sign({ id: account._id }, 'Nakul_Ecommerce');
      let nodemailer = require('nodemailer');

        let transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: 'nakulbhadrecha2026@gmail.com',
            pass: 'onfyzdjncyfuugcl'
          }
        });

        let mailOptions = {
          from: 'nakulbhadrecha2026@gmail.com',
          to: email,
          subject: 'Reset Your Password',
          text: `http://localhost:3000/ResetPassword/${account._id}/${token}`
        };

        await transporter.sendMail(mailOptions, function(error, info){
          if (error) {
            console.log(error);
          } else {
            return res.send({
              Status: 'Reset link sent successfully in your email !'})
          }
        });

        return res.status(200).json({
            message: "Account found. You can proceed with password reset."
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
});

app.post("/reset-password", async (req, res) => {
  try {
    const { id, token, password, confirmPassword } = req.body;

    jsonwebtoken.verify(token, "Nakul_Ecommerce", async (err, decoded) => {
      if (err) {
        return res.status(400).json({
          message: "Invalid or expired token"
        });
      }

      let account = await UserModel.findById(id);
      let Selected_Model = UserModel;

      if (!account) {
        account = await SuperAdminModel.findById(id);
        Selected_Model = SuperAdminModel;
      }

      if (!account) {
        return res.status(404).json({
          message: "Account not found"
        });
      }

      bcrypt.hash(password, 10).then(async (hash) => {
        await Selected_Model.findByIdAndUpdate(id, {
          password: hash
        });

        return res.status(200).json({
          message: "Password reset successful"
        });
      });
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
});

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
