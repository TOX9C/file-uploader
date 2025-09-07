const { Router } = require("express");
const fileRouter = Router();
const fileController = require("../controllers/fileController.js");

fileRouter.get("/", fileController.getAllFiles);
fileRouter.get("/upload", fileController.uploadFileGet);
fileRouter.get("/upload/:id", fileController.uploadFileGet);
fileRouter.post("/upload/:id", fileController.uploadFilePost);
fileRouter.post("/upload", fileController.uploadFilePost);
fileRouter.post("/:id/download", fileController.downloadFile);
fileRouter.get("/make-folder", fileController.addFolderGet);
fileRouter.post("/make-folder", fileController.addFolderPost);
fileRouter.get("/folder/:id", fileController.viewFolderGet);

module.exports = fileRouter;
