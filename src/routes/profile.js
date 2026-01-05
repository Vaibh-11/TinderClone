const express = require("express");
const router = express.Router();
const User = require("../models/user");
const { authentication } = require("../middleware/auth");
const bcrypt = require("bcrypt");

router.get("/view", authentication, async (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (err) {
    res.status(404).send(err.message);
  }
});

router.patch("/edit", authentication, async (req, res) => {
  const id = req.id;
  const { firstName, lastName, about, skills } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      id,
      {
        firstName,
        lastName,
        about,
        skills,
      },
      { new: true }
    );
    res.send(user);
  } catch (err) {
    res.status(404).send(err.message);
  }
});

router.patch("/password", authentication, async (req, res) => {
  const { password } = req.body;
  const id = req.id;
  try {
    bcrypt.genSalt(10, (err, salt) => {
      bcrypt.hash(password, salt, async (err, hash) => {
        const user = await User.findByIdAndUpdate(id, {
          password: hash,
        });
        res.send(user);
      });
    });
  } catch (err) {
    res.status(400).send(err.message);
  }
});
module.exports = router;
