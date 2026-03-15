const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

/**
 * Upload a PDF buffer to Cloudinary.
 * Returns the secure URL and public_id.
 *
 * @param {Buffer} buffer       - File buffer from multer (memoryStorage)
 * @param {string} originalName - Original filename (used as public_id base)
 * @param {string} folder       - Cloudinary folder (default: 'tender_pdfs')
 */
const uploadPDFToCloudinary = (buffer, originalName, folder = 'tender_pdfs') => {
  return new Promise((resolve, reject) => {
    // Strip extension for public_id
    const publicId = `${folder}/${Date.now()}_${originalName.replace(/\.[^.]+$/, '').replace(/\s+/g, '_')}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto',  // Changed from 'raw' to 'auto' to fix 401 viewing errors
        public_id:     publicId,
        format:        'pdf',
        overwrite:     false,
        tags:          ['tender', 'pdf'],
      },
      (error, result) => {
        if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`));
        resolve({
          url:       result.secure_url,
          public_id: result.public_id,
          bytes:     result.bytes,
          format:    result.format,
          created_at: result.created_at,
        });
      }
    );

    // Convert buffer → readable stream and pipe to Cloudinary
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

/**
 * Delete a resource from Cloudinary by public_id.
 */
const deleteFromCloudinary = async (publicId) => {
  return cloudinary.uploader.destroy(publicId);
};

module.exports = { uploadPDFToCloudinary, deleteFromCloudinary };
