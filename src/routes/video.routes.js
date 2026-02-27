const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload.middleware");

const {
  createVideo,
  getVideosByCollection,
  updateVideo,
  deleteVideo,
  addProductToVideo,
  removeProductFromVideo,
} = require("../controllers/video.controller");

router.post("/", upload.single("video"), createVideo);
router.get("/", getVideosByCollection);
router.put("/:id", upload.single("video"), updateVideo);
router.delete("/:id", deleteVideo);

router.patch("/:videoId/products", addProductToVideo);
router.delete("/:videoId/products/:productId", removeProductFromVideo);

module.exports = router;
