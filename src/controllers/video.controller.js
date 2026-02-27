const mongoose = require("mongoose");
const Video = require("../models/video.model");
const Collection = require("../models/collection.model");
const asyncHandler = require("../middlewares/asyncHandler");
const {
  uploadToCloudinary,
  deleteFromCloudniary,
  generateVideoPoster
} = require("../services/cloudinary.service");

/**
 * @desc Create Video
 * @route POST /api/v1/videos
 */
const createVideo = asyncHandler(async (req, res) => {
  const { collectionId } = req.body;

  if (!collectionId) {
    throw Object.assign(new Error("Collection ID is required"), {
      statusCode: 400,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(collectionId)) {
    throw Object.assign(new Error("Invalid Collection ID"), {
      statusCode: 400,
    });
  }

  if (!req.file) {
    throw Object.assign(new Error("Video file is required"), {
      statusCode: 400,
    });
  }

  const collectionExists = await Collection.findById(collectionId);
  if (!collectionExists) {
    throw Object.assign(new Error("Collection not found"), {
      statusCode: 404,
    });
  }

  const uploadedVideo = await uploadToCloudinary(
    req.file.buffer,
    "grid/videos",
    "video"
  );

 const posterUrl = generateVideoPoster(uploadedVideo.public_id);


  const video = await Video.create({
    collection: collectionId,
    videoUrl: uploadedVideo.secure_url,
    videoPublicId: uploadedVideo.public_id,
    posterUrl,
    products: [],
  });

  res.status(201).json({
    success: true,
    data: video,
  });
});

/**
 * @desc Get Videos by Collection
 * @route GET /api/v1/videos?collectionId=xxx
 */
const getVideosByCollection = asyncHandler(async (req, res) => {
  const { collectionId } = req.query;

  if (!collectionId) {
    throw Object.assign(new Error("Collection ID is required"), {
      statusCode: 400,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(collectionId)) {
    throw Object.assign(new Error("Invalid Collection ID"), {
      statusCode: 400,
    });
  }

  const videos = await Video.find({ collection: collectionId })
    .populate("collection", "name")
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    count: videos.length,
    data: videos,
  });
});

/**
 * @desc Search Videos
 * @route GET /api/v1/videos/search?query=abc
 */
const searchVideos = asyncHandler(async (req, res) => {
  const { query } = req.query;

  if (!query) {
    throw Object.assign(new Error("Search query is required"), {
      statusCode: 400,
    });
  }

  const videos = await Video.find({
    $or: [
      { "products.title": { $regex: query, $options: "i" } },
      { posterUrl: { $regex: query, $options: "i" } },
    ],
  })
    .populate("collection", "name")
    .lean();

  res.status(200).json({
    success: true,
    count: videos.length,
    data: videos,
  });
});

/**
 * @desc Update Video
 * @route PUT /api/v1/videos/:id
 */
const updateVideo = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error("Invalid Video ID"), {
      statusCode: 400,
    });
  }

  const video = await Video.findById(id);
  if (!video) {
    throw Object.assign(new Error("Video not found"), {
      statusCode: 404,
    });
  }

  if (req.file) {
    // Delete old video
    if (video.videoPublicId) {
      await deleteFromCloudniary(video.videoPublicId, "video");
    }

    // Upload new video
    const uploadedVideo = await uploadToCloudinary(
      req.file.buffer,
      "grid/videos",
      "video"
    );

    video.videoUrl = uploadedVideo.secure_url;
    video.videoPublicId = uploadedVideo.public_id;
    video.posterUrl = uploadedVideo.secure_url + ".jpg";
  }

  await video.save();

  res.status(200).json({
    success: true,
    data: video,
  });
});

/**
 * @desc Delete Video
 * @route DELETE /api/v1/videos/:id
 */
const deleteVideo = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error("Invalid Video ID"), {
      statusCode: 400,
    });
  }

  const video = await Video.findById(id);
  if (!video) {
    throw Object.assign(new Error("Video not found"), {
      statusCode: 404,
    });
  }

  if (video.videoPublicId) {
    await deleteFromCloudniary(video.videoPublicId, "video");
  }

  await video.deleteOne();

  res.status(200).json({
    success: true,
    message: "Video deleted successfully",
  });
});

/**
 * @desc Add Product Tag (Single or Multiple)
 * @route PATCH /api/v1/videos/:videoId/products
 */
const addProductToVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw Object.assign(new Error("Invalid Video ID"), {
      statusCode: 400,
    });
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw Object.assign(new Error("Video not found"), {
      statusCode: 404,
    });
  }

  // Support single or multiple products
  const incomingProducts = Array.isArray(req.body.products)
    ? req.body.products
    : [req.body];

  if (!incomingProducts || incomingProducts.length === 0) {
    throw Object.assign(new Error("Product details are required"), {
      statusCode: 400,
    });
  }

  let addedProducts = [];

  for (let product of incomingProducts) {
    const { shopifyProductId, title, image, productUrl } = product;

    // Validate required fields
    if (!shopifyProductId || !title || !productUrl) {
      continue; // skip invalid product
    }

    const alreadyTagged = video.products.find(
      (p) =>
        String(p.shopifyProductId) ===
        String(shopifyProductId)
    );

    if (!alreadyTagged) {
      video.products.push({
        shopifyProductId,
        title,
        image,
        productUrl,
      });

      addedProducts.push(shopifyProductId);
    }
  }

  await video.save();

  res.status(200).json({
    success: true,
    message: `${addedProducts.length} product(s) added`,
    data: video,
  });
});

/**
 * @desc Remove Product Tag
 * @route DELETE /api/v1/videos/:videoId/products/:productId
 */
const removeProductFromVideo = asyncHandler(async (req, res) => {
  const { videoId, productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw Object.assign(new Error("Invalid Video ID"), {
      statusCode: 400,
    });
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw Object.assign(new Error("Video not found"), {
      statusCode: 404,
    });
  }

  video.products = video.products.filter(
    (p) => p.shopifyProductId !== productId
  );

  await video.save();

  res.status(200).json({
    success: true,
    data: video,
  });
});

module.exports = {
  createVideo,
  getVideosByCollection,
  searchVideos,
  updateVideo,
  deleteVideo,
  addProductToVideo,
  removeProductFromVideo,
};
