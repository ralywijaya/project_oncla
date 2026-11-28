const jwt = require('jsonwebtoken');

const Login = (req, res, next) => {
  const aunthHeader = req.headers.authorization;

  // console.log(aunthHeader);

  if (!aunthHeader) {
    return res.status(401).json({ message: 'login dahulu ' });
  }
  const token = aunthHeader.split(' ')[1];
console.log("AUTH HEADER:", req.headers.authorization ? "ADA" : "TIDAK ADA");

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

module.exports =  Login ;
