const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validId = (id) => /^\d+$/.test(id) && Number(id) > 0;
const validPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 12 &&
  Buffer.byteLength(password, 'utf8') <= 72;

const getAdminUsers = async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, status, last_login, created_at
       FROM admin_users
       ORDER BY status DESC, name ASC`,
    );
    return res.status(200).json({
      success: true,
      message: 'Administrator accounts fetched successfully',
      data: rows,
    });
  } catch (error) {
    console.error('Get administrator accounts error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch administrator accounts',
    });
  }
};

const createAdminUser = async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body.password;

  if (!name || name.length > 150 || !email || email.length > 190 || !emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Enter a name (up to 150 characters) and a valid email address',
    });
  }
  if (!validPassword(password)) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 12 characters and no more than 72 UTF-8 bytes',
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      `INSERT INTO admin_users (name, email, password_hash, role, status)
       VALUES (?, ?, ?, 'Admin', 1)`,
      [name, email, passwordHash],
    );
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, status, last_login, created_at
       FROM admin_users
       WHERE id = ?`,
      [result.insertId],
    );

    return res.status(201).json({
      success: true,
      message: 'Administrator account created successfully',
      data: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An administrator account with this email already exists',
      });
    }
    console.error('Create administrator account error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to create administrator account',
    });
  }
};

const updateAdminUser = async (req, res) => {
  const { id } = req.params;
  if (!validId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid administrator ID' });
  }

  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body.password;

  if (!name || name.length > 150 || !email || email.length > 190 || !emailPattern.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Enter a name (up to 150 characters) and a valid email address',
    });
  }
  if (password !== undefined && password !== '' && !validPassword(password)) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 12 characters and no more than 72 UTF-8 bytes',
    });
  }

  try {
    const [existing] = await pool.execute(
      'SELECT id FROM admin_users WHERE id = ? LIMIT 1',
      [id],
    );
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Administrator account not found' });
    }

    const values = [name, email];
    let passwordSql = '';
    if (password) {
      passwordSql = ', password_hash = ?';
      values.push(await bcrypt.hash(password, 12));
    }
    values.push(id);
    await pool.execute(
      `UPDATE admin_users
       SET name = ?, email = ?${passwordSql}
       WHERE id = ?`,
      values,
    );
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, status, last_login, created_at
       FROM admin_users
       WHERE id = ?`,
      [id],
    );

    return res.status(200).json({
      success: true,
      message: 'Administrator account updated successfully',
      data: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An administrator account with this email already exists',
      });
    }
    console.error('Update administrator account error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to update administrator account',
    });
  }
};

const updateAdminUserStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!validId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid administrator ID' });
  }
  if (![true, false, 1, 0].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be active or inactive' });
  }
  if (Number(id) === Number(req.admin.id) && !status) {
    return res.status(400).json({
      success: false,
      message: 'You cannot deactivate your own administrator account',
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [admins] = await connection.execute(
      'SELECT id, role, status FROM admin_users WHERE id = ? FOR UPDATE',
      [id],
    );
    if (!admins.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Administrator account not found' });
    }

    const admin = admins[0];
    const nextStatus = status === true || status === 1 ? 1 : 0;
    if (admin.role === 'Super Admin' && Number(admin.status) === 1 && nextStatus === 0) {
      const [otherSuperAdmins] = await connection.execute(
        `SELECT id
         FROM admin_users
         WHERE role = 'Super Admin' AND status = 1 AND id != ?
         FOR UPDATE`,
        [id],
      );
      if (!otherSuperAdmins.length) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: 'The last active Super Admin cannot be deactivated',
        });
      }
    }

    await connection.execute('UPDATE admin_users SET status = ? WHERE id = ?', [nextStatus, id]);
    await connection.commit();

    const [rows] = await pool.execute(
      `SELECT id, name, email, role, status, last_login, created_at
       FROM admin_users
       WHERE id = ?`,
      [id],
    );
    return res.status(200).json({
      success: true,
      message: `Administrator account ${nextStatus ? 'activated' : 'deactivated'}`,
      data: rows[0],
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Update administrator status error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to update administrator status',
    });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  updateAdminUserStatus,
};
