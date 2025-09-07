const multer = require("multer");
const fs = require("fs");
const path = require("node:path");
const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

const isAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect("/login");
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      if (!req.isAuthenticated) {
        return cb(new Error("user is not auth"));
      }
      const userFolder = path.join("uploads", req.user.username);
      fs.mkdirSync(userFolder, { recursive: true });
      cb(null, userFolder);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname));
    },
  }),
});

const getAllFiles = async (req, res) => {
  try {
    const userId = req.user.id;
    const usersFiles = await prisma.file.findMany({
      where: {
        userId: userId,
        folderId: null,
      },
    });
    const userFolders = await prisma.folder.findMany({
      where: {
        userId: userId,
      },
      include: {
        files: true,
      },
    });
    res.render("files", { files: usersFiles, folders: userFolders });
  } catch (err) {
    if (err) throw err;
  }
};

const uploadFileGet = (req, res) => {
  const folderId = req.params.id || null;
  res.render("uploadFile", { folderId: folderId });
};

const uploadFilePost = (req, res) => {
  upload.single("myFile")(req, res, async (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("upload failed");
    }
    const { filename, path, size } = req.file;
    const folderId = req.body.folderId;
    const parsedFolderId = folderId ? parseInt(folderId) : null;

    console.log(parsedFolderId, folderId);
    await prisma.file.create({
      data: {
        name: filename,
        path: path,
        size: size,
        userId: req.user.id,
        folderId: parsedFolderId,
      },
    });
    res.redirect("/");
  });
};

const downloadFile = async (req, res) => {
  const fileId = parseInt(req.params.id);
  const file = await prisma.file.findUnique({
    where: { id: fileId, userId: req.user.id },
  });
  if (!file) return res.status(500).send("file not found");
  res.download(file.path, file.name);
};

const addFolderGet = (req, res) => {
  res.render("add-folder");
};
const addFolderPost = async (req, res) => {
  try {
    folderName = req.body.folderName;
    const userFolder = path.join("uploads", req.user.username, folderName);
    fs.mkdirSync(userFolder, { recursive: true });
    await prisma.folder.create({
      data: {
        name: folderName,
        path: userFolder,
        userId: req.user.id,
      },
    });
    res.redirect("/files");
  } catch (err) {
    throw err;
  }
};

const viewFolderGet = async (req, res) => {
  try {
    folderId = parseInt(req.params.id);
    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      include: { files: true },
    });
    res.render("folder", { folder: folder });
  } catch (err) {
    throw err;
  }
};

module.exports = {
  viewFolderGet,
  addFolderGet,
  addFolderPost,
  getAllFiles,
  uploadFilePost,
  uploadFileGet,
  downloadFile,
};
