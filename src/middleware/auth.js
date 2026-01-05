const User = require("../models/user");
const jwt = require("jsonwebtoken");
module.exports.authentication = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      throw new Error("Pleasse Login");
    }
    const decode = await jwt.verify(token, "devtinder@12");
    const { id } = decode;
    const user = await User.findById(id);
    if (!user) {
      throw new Error("User not found");
    }
    req.user = user;
    req.id = id;
    next();
  } catch (err) {
    res.status(400).send(err.message);
  }
};
