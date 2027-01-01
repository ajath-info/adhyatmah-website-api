const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "No Token Provided" });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({
      success: false,
      message: "Server authentication is not configured",
    });
  }

  jwt.verify(
    token.replace("Bearer ", ""),
    jwtSecret,
    (err, decoded) => {
      if (err) {
        if (err.name === "TokenExpiredError") {
          return res.status(401).json({
            success: false,
            message: "Token expired",
            code: 401,
          });
        }
        return res.status(401).json({
          success: false,
          message: "Invalid token",
        });
      }

      req.user = decoded;
      next();
    }
  );
}
module.exports = verifyToken;
