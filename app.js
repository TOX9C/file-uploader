require("dotenv").config();
const express = require("express");
const path = require("node:path");
const passport = require("./auth.js");
const session = require("express-session");
const { PrismaClient } = require("./generated/prisma");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");

const indexRouter = require("./routers/indexRouter.js");
const fileRouter = require("./routers/fileRouter.js");

const app = express();
const prisma = new PrismaClient();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
    secret: process.env.SECRET_CODE,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
    }),
  }),
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/", indexRouter);
app.use("/files", fileRouter);

app.listen(3000, (err) => {
  if (err) throw err;
  console.log("server is up");
});
