const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Authorization token is required',
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization format',
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(parts[1], process.env.JWT_SECRET);
  } catch (error) {
    console.error('Authentication error:', error.message);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token has expired' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    !Number.isInteger(Number(decoded.id))
  ) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }

  try {
    const [admins] = await pool.execute(
      'SELECT id, email, role, status FROM admin_users WHERE id = ? LIMIT 1',
      [decoded.id],
    );
    const admin = admins[0];
    if (!admin || Number(admin.status) !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Your admin account is inactive or unavailable',
      });
    }

    req.admin = {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    };
    return next();
  } catch (error) {
    console.error('Admin account verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to verify administrator account',
    });
  }
};

module.exports = authMiddleware;
