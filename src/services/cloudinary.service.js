const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

/**
 * Upload file to Cloudinary
 * @param {Buffer} fileBuffer
 * @param {String} folder
 * @param {String} resourceType
 * @returns {Promise<Object>}
 */


const uploadToCloudinary = (fileBuffer, folder, resourceType = "image") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

const generateVideoPoster = (publicId) => {
  return cloudinary.url(publicId, {
    resource_type: "video",
    format: "jpg",
    transformation: [{ start_offset: 1 }],
  });
};





//delete file from cloudinary

const deleteFromCloudniary = async (PublicId, resourceType = "image") => {
    return cloudinary.uploader.destroy(PublicId,{
        resource_type:resourceType
    });
};

module.exports = {
    uploadToCloudinary,
    deleteFromCloudniary,
    generateVideoPoster
}