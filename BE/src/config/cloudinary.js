const cloudinary = require("cloudinary").v2;
const stream = require("stream");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImageBuffer = (buffer) => {
  return new Promise((resolve, reject) => {
    const passthrough = new stream.PassThrough();

    const cloudStream = cloudinary.uploader.upload_stream(
      { folder: "badminconnect/slots" },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      }
    );

    passthrough.end(buffer);
    passthrough.pipe(cloudStream);
  });
};

const deleteImage = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  uploadImageBuffer, // <--- ĐÚNG
  deleteImage,
};
