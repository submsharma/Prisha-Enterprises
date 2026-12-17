const { pool } = require('../config/database');

const validId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;
const normalizeName = (name) => (typeof name === 'string' ? name.trim() : '');

const getPublicBrands = async (_req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        b.id,
        b.name,
        COUNT(DISTINCT p.id) AS active_product_count,
        COALESCE(GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', '), '') AS categories
      FROM brands b
      LEFT JOIN products p
        ON p.brand_id = b.id
        AND p.status = 1
        AND p.deleted_at IS NULL
      LEFT JOIN product_categories c ON c.id = p.category_id
      GROUP BY b.id, b.name
      ORDER BY b.name
    `);

    return res.status(200).json({
      success: true,
      message: 'Brands fetched successfully',
      data: rows,
    });
  } catch (error) {
    console.error('Get public brands error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch brands' });
  }
};

const getBrands = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name FROM brands ORDER BY id DESC');

    return res.status(200).json({
      success: true,
      message: 'Brands fetched successfully',
      data: rows,
    });
  } catch (error) {
    console.error('Get brands error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch brands' });
  }
};

const createBrand = async (req, res) => {
  const name = normalizeName(req.body?.name);

  if (!name) {
    return res.status(400).json({ success: false, message: 'Brand name is required' });
  }

  try {
    const [result] = await pool.execute('INSERT INTO brands (name) VALUES (?)', [name]);
    const [rows] = await pool.execute('SELECT id, name FROM brands WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Brand created successfully',
      data: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A brand with this name already exists' });
    }

    console.error('Create brand error:', error);
    return res.status(500).json({ success: false, message: 'Unable to create brand' });
  }
};

const updateBrand = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid brand id' });
  }

  const name = normalizeName(req.body?.name);
  if (!name) {
    return res.status(400).json({ success: false, message: 'Brand name is required' });
  }

  try {
    const [existing] = await pool.execute('SELECT id FROM brands WHERE id = ?', [req.params.id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }

    await pool.execute('UPDATE brands SET name = ? WHERE id = ?', [name, req.params.id]);
    const [rows] = await pool.execute('SELECT id, name FROM brands WHERE id = ?', [req.params.id]);

    return res.status(200).json({
      success: true,
      message: 'Brand updated successfully',
      data: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A brand with this name already exists' });
    }

    console.error('Update brand error:', error);
    return res.status(500).json({ success: false, message: 'Unable to update brand' });
  }
};

const deleteBrand = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid brand id' });
  }

  try {
    const [result] = await pool.execute('DELETE FROM brands WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Brand deleted successfully',
      data: null,
    });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        success: false,
        message: 'This brand is assigned to products and cannot be deleted',
      });
    }

    console.error('Delete brand error:', error);
    return res.status(500).json({ success: false, message: 'Unable to delete brand' });
  }
};

module.exports = {
  getPublicBrands,
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
