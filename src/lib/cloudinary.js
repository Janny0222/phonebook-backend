// backend/src/lib/cloudinary.js
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload an in-memory buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder  Cloudinary folder, e.g. 'phonebook/contacts'
 * @returns {Promise<string>} Secure URL of the uploaded image
 */
export function uploadToCloudinary(buffer, folder = 'phonebook/contacts') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      }
    );
    Readable.from(buffer).pipe(stream);
  });
}
