const upload = require('../middleware/uploadMiddleware');
const { uploadToCloudinary } = require('../config/cloudinary');

router.post('/upload', protect, admin, upload.array('images', 4), async (req, res) => {
  const imageUrls = [];
  for (const file of req.files) {
    const url = await uploadToCloudinary(file.path);
    imageUrls.push(url);
  }
  res.json({ images: imageUrls });
});