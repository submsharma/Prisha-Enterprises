const { pool } = require('../config/database');
const { sendEnquiryNotification } = require('../services/email.service');

const validId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;
const trimmedString = (value) => (typeof value === 'string' ? value.trim() : '');

const createEnquiry = async (req, res) => {
  const body = req.body || {};
  const name = trimmedString(body.name);
  const phone = trimmedString(body.phone);
  const email = trimmedString(body.email) || null;
  const location = trimmedString(body.location) || null;
  const requirement = trimmedString(body.requirement);
  const message = trimmedString(body.message) || null;

  if (!name || !phone || !requirement) {
    return res.status(400).json({
      success: false,
      message: 'Name, phone, and requirement are required',
    });
  }

  if (name.length > 150 || phone.length > 30 || requirement.length > 100) {
    return res.status(400).json({ success: false, message: 'One or more fields are too long' });
  }

  if (email && (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address' });
  }

  if (location && location.length > 150) {
    return res.status(400).json({ success: false, message: 'Location is too long' });
  }

  if (message && message.length > 5000) {
    return res.status(400).json({ success: false, message: 'Message must be 5000 characters or fewer' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO enquiries (name, phone, email, location, enquiry_type, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, phone, email, location, requirement, message],
    );
    const [rows] = await pool.execute(
      `SELECT id, name, phone, email, location, enquiry_type AS requirement, message, status, created_at
       FROM enquiries
       WHERE id = ?`,
      [result.insertId],
    );

    let notificationSent = false;
    try {
      await sendEnquiryNotification(rows[0]);
      notificationSent = true;
    } catch (error) {
      console.error('Enquiry saved, but email notification failed:', error.message);
    }

    return res.status(201).json({
      success: true,
      message: notificationSent
        ? 'Enquiry submitted successfully'
        : 'Enquiry submitted, but email notification could not be sent',
      notificationSent,
      data: rows[0],
    });
  } catch (error) {
    console.error('Create enquiry error:', error);
    return res.status(500).json({ success: false, message: 'Unable to submit your enquiry' });
  }
};

const getEnquiries = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, phone, email, location, enquiry_type AS requirement, message, status, created_at
       FROM enquiries
       ORDER BY created_at DESC, id DESC`,
    );

    return res.status(200).json({
      success: true,
      message: 'Enquiries fetched successfully',
      data: rows,
    });
  } catch (error) {
    console.error('Get enquiries error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch enquiries' });
  }
};

const updateEnquiryStatus = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid enquiry id' });
  }

  const status = req.body?.status;
  const allowedStatuses = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${allowedStatuses.join(', ')}`,
    });
  }

  try {
    const [existing] = await pool.execute('SELECT id FROM enquiries WHERE id = ?', [req.params.id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    await pool.execute(
      'UPDATE enquiries SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, req.params.id],
    );
    const [rows] = await pool.execute(
      `SELECT id, name, phone, email, location, enquiry_type AS requirement, message, status, created_at
       FROM enquiries
       WHERE id = ?`,
      [req.params.id],
    );

    return res.status(200).json({
      success: true,
      message: 'Enquiry status updated',
      data: rows[0],
    });
  } catch (error) {
    console.error('Update enquiry status error:', error);
    return res.status(500).json({ success: false, message: 'Unable to update enquiry status' });
  }
};

module.exports = {
  createEnquiry,
  getEnquiries,
  updateEnquiryStatus,
};
