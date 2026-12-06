const jwt = require("jsonwebtoken");
const User = require("../models/User");

// checks if the user is logged in
exports.protect = async (req, res, next) => {
  try {
    let token;
    const header = req.headers.authorization;

    if (header && header.startsWith("Bearer ")) {
      token = header.split(" ")[1];
    }

    if (!token) {
      res.status(401);
      throw new Error("Not authorized, no token");
    }

    // verify the token using our secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401);
      throw new Error("User no longer exists");
    }

    req.user = user;
    next();
  } catch (err) {
    // token errors should be 401
    if (res.statusCode === 200) res.status(401);
    next(err);
  }
};

// checks if the user has the right role
exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error("You are not allowed to do this"));
    }
    next();
  };
};