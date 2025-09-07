const jwt = require("jsonwebtoken");
const User  = require("../models/users");

const userAuth = async (req, res, next) => {
  try {
    //read the token from the req cookies
    const { token } = req.cookies;
    if (!token) {
      return res.status(401).send("Please Login!")
    }
    const decoded = await jwt.verify(token, "DEV@Tinder$123");
    const { _id } = decoded;
    const user = await User.findById(_id);
    if (!user) {
      throw new Error("User not found");
    }
    req.user = user;
    next(); //to move to the req handler
  } catch (error) {
    res.status(400).send("Error: " + error.message);
  }
};

module.exports = { userAuth };
