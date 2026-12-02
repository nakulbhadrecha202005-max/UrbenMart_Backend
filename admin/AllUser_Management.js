const User = require("../Database_Models/Users");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const SuperAdmin_model  = require("../admin/SuperAdmin_model")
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

const Controller_User_Update_Profile = async (req, res) => {
    try {

        const { id, user, mobile, role } = req.body;
        console.log("Received Data:", { id, user, mobile, role });
        // const Check_User = await User.findById(id);
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

  
       if (
            typeof user !== "string" ||
            !/^[a-zA-Z\s]+$/.test(user.trim()) ||
            user.trim().length < 3
        ) {
            return res.status(400).json({
                message: "Name must contain only letters and be at least 3 characters long"
            });
        }
        // Mobile number validation (10 digits)
        if (!mobile || !/^[6-9]\d{9}$/.test(String(mobile))) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit mobile number"
            });
        }
        // Select collection based on role
        let Selected_Model;

        if (role === "super_admin") {
            Selected_Model = SuperAdmin_model;
        } else if (role === "admin" || role === "user") {
            Selected_Model = User;
        } else {
            return res.status(403).json({
                message: "Unauthorized role"
            });
        }

        // Update profile
        const Updated_User = await Selected_Model.findByIdAndUpdate(
            id,
            {
                user: user.trim(),
                mobile: String(mobile)
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password -confirmPassword");
        console.log("Updated User:", Updated_User);
        if (!Updated_User) {
            return res.status(404).json({
                message: "User not found/Update Failed"
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user: Updated_User
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
module.exports = {
    Controller_User_Create,
    Controller_User_Read,
    Controller_User_Update,
    Controller_User_Delete,
    Controller_User_Update_Profile
};