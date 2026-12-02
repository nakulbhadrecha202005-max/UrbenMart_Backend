const jwt = require("jsonwebtoken");
// const SuperAdmin_model = require('./SuperAdmin_model');

const Admin_Middleware = async (req, res, next) => {
  try {
    if (!req.user) {
      const token = req.cookies?.token;

      if (!token) {
        return res.status(401).json({ message: "Authentication required" });
      }
      const user = jwt.verify(token, "Nakul_Ecommerce");
      req.user = user;
    }
    console.log("User role from middleware:", req.user);
    if (req.user?.role !== "admin" && req.user?.role !== "super_admin") {
      return res.status(403).json({
        message: "Admin access required"
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Invalid or expired token",
      error: error.message
    });
  }
};

module.exports = Admin_Middleware;



