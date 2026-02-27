const Collection = require("../models/collection.model");
const asyncHandler = require("../middlewares/asyncHandler");
const { uploadToCloudinary, deleteFromCloudniary } = require("../services/cloudinary.service")

//create collection

const createCollection = asyncHandler(async (req, res) => {
  const { name, imageUrl } = req.body;

  if (!name) {
    const error = new Error("Collection name is required");
    error.statusCode = 400;
    throw error;
  }

  if(!req.file) {
    const error = new Error("Image file is required");
    error.statusCode = 400;
    throw error;
  }

  const uploadedImage = await uploadToCloudinary(
    req.file.buffer,
    "grid/collections",
    "image"
  )

   const collection = await Collection.create({
    name: name.trim(),
    imageUrl: uploadedImage.secure_url,
    imagePublicId: uploadedImage.public_id,
  });

  res.status(201).json({
    success: true,
    data: collection,
  });
});


const getCollections = asyncHandler(async (req, res) => {
  const { search } = req.query;

  const query = {};

  if (search) {
    query.name = { $regex: search, $options: "i" }; // case insensitive
  }

  const collections = await Collection.find(query)
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    count: collections.length,
    data: collections,
  });
});


//update collection

const updateCollection = asyncHandler(async (req,res) => {
  const {id} = req.params;
  const {name} = req.body;

  const collection = await Collection.findById(id);

  if(!collection) {
    const error = new Error("Collection not found");
    error.statusCode = 404;
    throw error;
  }

  if(name) {
    collection.name = name.trim();
  }

  //if new image uploaded
  if(req.file) {
    //delete old img
    if(collection.imagePublicId) {
      await deleteFromCloudniary(collection.imagePublicId);
    }

    const uploadedImage = await uploadToCloudinary(
      req.file.buffer,
      "grid/collections",
      "image"
    );

    collection.imageUrl = uploadedImage.secure_url;
    collection.imagePublicId = uploadedImage.public_id;
  }
   await collection.save();

  res.status(200).json({
    success: true,
    data: collection,
  });
  

})

//delete collection
const deleteCollection = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const collection = await Collection.findById(id);

  if (!collection) {
    const error = new Error("Collection not found");
    error.statusCode = 404;
    throw error;
  }

  // delete image from cloudinary
  if (collection.imagePublicId) {
    await deleteFromCloudniary(collection.imagePublicId);
  }

  await collection.deleteOne();

  res.status(200).json({
    success: true,
    message: "Collection deleted successfully",
  });
});


module.exports = {
  createCollection, 
  getCollections ,
  updateCollection,
  deleteCollection 
};
