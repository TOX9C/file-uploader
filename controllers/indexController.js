const passport = require("../auth.js");
const bcrypt = require("bcrypt");
const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

const loginGet = (req, res) => {
  res.render("login-form");
};
const loginPost = (req, res, next) => {
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login",
  })(req, res, next);
};

const signUpGet = (req, res) => {
  res.render("sign-up-form");
};
const signUpPost = async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashedPass = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        username: username,
        password: hashedPass,
      },
    });
    res.redirect("/login");
  } catch (err) {
    throw err;
  }
};

const getIndex = (req, res) => res.render("index");

module.exports = {
  loginGet,
  loginPost,
  signUpGet,
  signUpPost,
  getIndex,
};
