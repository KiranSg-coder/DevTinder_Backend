const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileDate } = require("../utils/validation");
const bcrypt = require('bcrypt');
const validator = require('validator')



profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileDate(req)) {
      throw new Error("Invalid Edit Request");
    }

    const loggedOInUser = req.user;

    Object.keys(req.body).forEach(
      (key) => (loggedOInUser[key] = req.body[key])
    );

    await loggedOInUser.save();

    res.json({
      message: `${loggedOInUser.firstName}, your profile updated successfully`,
      data: loggedOInUser,
    });
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

profileRouter.patch("/profile/password",  userAuth, async (req, res) => {
  try {
    const loggedOInUser = req.user;
    const { oldPassword, newPassword} = req.body;

    if(! oldPassword || ! newPassword) { 
      throw new Error("Old password and new password are requires");
    }

    const isMatch = await loggedOInUser.validatePassword(oldPassword)
    if(! isMatch) {
      throw new Error("Old password is incorrect");
    }

    if(newPassword.length < 6) {
      throw new Error("New password must be at least 6 characters.")
    }
    if(!validator.isStrongPassword(newPassword)) {
      throw new Error("Please enter a strong password")
    }

    loggedOInUser.password = await bcrypt.hash(newPassword, 10);
    await loggedOInUser.save();
    res.send("Password updated successfully.")

  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
})

module.exports = profileRouter;
