const jwt = require("jsonwebtoken");

const Login = (req, res, next) => {
  const cookieToken = req.cookies?.accessToken;

  console.log("COOKIE ACCESS TOKEN:", cookieToken);

  if (!cookieToken) {
    return res.status(401).json({ message: "Login dahulu" });
  }

  // Ambil token langsung jika tanpa "Bearer ", atau split jika ada "Bearer "
  const token = cookieToken.startsWith("Bearer ")
    ? cookieToken.split(" ")[1]
    : cookieToken;

  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);

    console.log("JWT VALID:", decode);

    req.user = decode;
    next();
  } catch (error) {
    console.log("JWT ERROR:", error.message);

    return res.status(401).json({
      message: "Token tidak valid",
    });
  }
};

module.exports = Login;
