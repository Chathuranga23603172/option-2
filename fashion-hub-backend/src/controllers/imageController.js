const { uploadToCloudinary } = require('../config/cloudinary');
const fs = require('fs');

// @desc    Upload product images
// @route   POST /api/upload/images
// @access  Private/Admin
exports.uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const imageUrls = [];

    // Upload each file to Cloudinary
    for (const file of req.files) {
      const imageUrl = await uploadToCloudinary(file.path);
      imageUrls.push(imageUrl);
      
      // Delete local file after upload
      fs.unlinkSync(file.path);
    }

    res.json({ 
      message: 'Images uploaded successfully',
      images: imageUrls 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};