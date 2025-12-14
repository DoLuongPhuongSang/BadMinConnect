const cloudinary = require("cloudinary").v2;
const stream = require("stream");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImage = async (
  file,
  folder = "badminconnect/courts",
  options = {}
) => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: "auto",
      transformation: [
        {
          width: options.width || 800,
          height: options.height || 600,
          crop: "limit",
        },
        { quality: "auto" },
        { fetch_format: "auto" },
      ],
      ...options,
    });
    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw error;
  }
};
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
  uploadImage,
  cloudinary,
  uploadImageBuffer,
  deleteImage,
};
