const User = require("../Database_Models/Users");
const bcrypt = require("bcryptjs");

// CREATE USER
const Controller_User_Create = async (req, res) => {
    try {
        const { user, email, mobile, password, confirmPassword, role } = req.body;

        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Password does not match" });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const New_User = await User.create({
            user,
            email,
            mobile,
            password: hashedPassword,
            role: role || "user"
        });

        res.status(201).json({
            message: "User created successfully",
            data: New_User
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// READ USERS
const Controller_User_Read = async (req, res) => {
    try {
        const Users = await User.find().select("-confirmPassword");

        res.status(200).json({
            message: "Users fetched successfully",
            data: Users
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// UPDATE USER
const Controller_User_Update = async (req, res) => {
    try {
        const { id } = req.params;

        const Updated_User = await User.findByIdAndUpdate(
            id,
            {
                user: req.body.user,
                email: req.body.email,
                mobile: req.body.mobile,
                role: req.body.role
            },
            { new: true, runValidators: true }
        ).select("-password -confirmPassword");

        if (!Updated_User) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            message: "User updated successfully",
            data: Updated_User
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// DELETE USER
const Controller_User_Delete = async (req, res) => {
    try {
        const { id } = req.params;

        const Deleted_User = await User.findByIdAndDelete(id);

        if (!Deleted_User) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    Controller_User_Create,
    Controller_User_Read,
    Controller_User_Update,
    Controller_User_Delete
};