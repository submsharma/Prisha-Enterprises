const uploadProductImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'An image file is required',
    });
  }

  const baseUrl = process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  const image = `${baseUrl}/uploads/products/${req.file.filename}`;

  return res.status(201).json({
    success: true,
    message: 'Image uploaded successfully',
    data: {
      image,
      url: image,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
};

module.exports = uploadProductImage;