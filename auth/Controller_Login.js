const userModelDB = require('../Database_Models/Users')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const SuperAdmin_model = require('../admin/SuperAdmin_model')
const Controller_login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        let account = await userModelDB.findOne({ email });
        let role = account?.role;

        if (!account) {
            account = await SuperAdmin_model.findOne({ email });
            role = account ? "super_admin" : null;
        }

        console.log("Account:", account);
        console.log("Role:", role);

        if (!account) {
            return res.status(403).json({
                message: "Email and password was wrong.",
                status: false
            });
        }

        const password_check = await bcrypt.compare(password, account.password)
        if (!password_check) {
            return res.status(403).json({
                message: "Email or Password was wrong",
                success: false
            });
        }

        const payload = {
            _id: account._id,
            email: account.email,
            role: role
        };

        const token = jwt.sign(payload, "Nakul_Ecommerce");

        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 365 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Login successful",
            success: true,
            user: {
                _id: account._id,
                email: account.email,
                role: role
            }
        });
    } catch (err) {
        return res.status(500).json({
            message: err.message
        })
    }
}

const Controller_signup = async (req, res) => {
    try {
        const { user, email, mobile, password, confirmPassword } = req.body;
        const users = await userModelDB.findOne({ email })
        if (users) {
            return res.status(409).json({ message: "user already existed", success: false })
        }
        if (password !== confirmPassword) {
            return res.status(409).json({ message: "password and confirmPassword are not matching", success: false })
        }
        const Check_duplicate_no = await userModelDB.findOne({ mobile: mobile })
        if (Check_duplicate_no) {
            return res.status(409).json({ message: "Mobile number already existed", success: false })
        }
        const UserModel = new userModelDB({
            user,
            email,
            mobile,
            password: await bcrypt.hash(password, 10),
            confirmPassword: await bcrypt.hash(confirmPassword, 10)
        })
        await UserModel.save();
        res.status(201).json({ message: "Signup Successfully", success: true })
    } catch (err) {
        return res.status(500).json({
            message: err.message,
            success: false
        })
    }
}
module.exports = { Controller_login, Controller_signup }