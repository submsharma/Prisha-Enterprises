const superAdminMiddleware = (req, res, next) => {
  if (req.admin.role !== 'Super Admin') {
    return res.status(403).json({
      success: false,
      message: 'Only a Super Admin can manage administrator accounts',
    });
  }

  return next();
};

module.exports = superAdminMiddleware;
