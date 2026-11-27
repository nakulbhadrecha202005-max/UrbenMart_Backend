const jwt = require("jsonwebtoken");
const User = require("../Database_Models/Users");
const SuperAdmin_model = require("../admin/SuperAdmin_model");

const checkAuth = async (req, res, next) => {
    const token = req.cookies?.token;
    // console.log(req.cookies?.token);
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Not authenticated"
        });
    }

    try {
        const decoded = jwt.verify(token, "Nakul_Ecommerce");
        
        let userDoc = null;
        try {
            if (decoded._id) {
                userDoc = await User.findById(decoded._id).select("-password -confirmPassword").lean();
                if (!userDoc) {
                    userDoc = await SuperAdmin_model.findById(decoded._id).select("-password -confirmPassword").lean();
                }
            }
            if (!userDoc && decoded.email) {
                userDoc = await User.findOne({ email: decoded.email }).select("-password -confirmPassword").lean();
                if (!userDoc) {
                    userDoc = await SuperAdmin_model.findOne({ email: decoded.email }).select("-password -confirmPassword").lean();
                }
            }
        } catch (dbErr) {
            console.error("Database lookup error in checkAuth:", dbErr.message);
        }

        const user = userDoc ? {
            ...userDoc,
            _id: userDoc._id,
            user: userDoc.user || "",
            email: userDoc.email || decoded.email,
            mobile: userDoc.mobile || userDoc.mobilenumber || "",
            role: userDoc.role || decoded.role || "user",
            createdAt: userDoc.createdAt,
            updatedAt: userDoc.updatedAt
        } : {
            _id: decoded._id,
            email: decoded.email,
            role: decoded.role || "user"
        };

        // Ensure passwords are never exposed
        delete user.password;
        delete user.confirmPassword;

        return res.status(200).json({
            success: true,
            user,
            data: user
        });
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = checkAuth;