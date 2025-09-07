const { Router } = require("express");
const indexRouter = Router();
const indexController = require("../controllers/indexController.js");
const multer = require("multer");
const path = require("node:path");

const isAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/login");
};

indexRouter.get("/", isAuth, indexController.getIndex);
indexRouter.get("/login", indexController.loginGet);
indexRouter.post("/login", indexController.loginPost);
indexRouter.get("/sign-up", indexController.signUpGet);
indexRouter.post("/sign-up", indexController.signUpPost);

module.exports = indexRouter;
