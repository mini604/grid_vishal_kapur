const express = require("express");
const router = express.Router();

const upload = require("../middlewares/upload.middleware");
const { createCollection, getCollections , updateCollection,deleteCollection} = require("../controllers/collection.Controller");

/**
 * @route POST /api/v1/collections
 * @desc Create Collection with Image Upload
 */
router.post(
  "/",
  upload.single("image"),   
  createCollection
);

router.get("/", getCollections)

router.put("/:id", upload.single("image"), updateCollection);

router.delete("/:id", deleteCollection);


module.exports = router;
