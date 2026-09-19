const { pool } = require('../config/database');

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const validId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;
const normalizeStatus = (status) =>
  status === true || status === 1 || status === '1' || status === 'true' ? 1 : 0;

const createUniqueSlug = async (value, excludeId = null) => {
  const baseSlug = slugify(value) || `category-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;

  while (true) {
    const sql = excludeId
      ? 'SELECT id FROM product_categories WHERE slug = ? AND id != ? LIMIT 1'
      : 'SELECT id FROM product_categories WHERE slug = ? LIMIT 1';
    const params = excludeId ? [slug, excludeId] : [slug];
    const [rows] = await pool.execute(sql, params);

    if (rows.length === 0) return slug;

    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
};

const getCategories = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM product_categories ORDER BY created_at DESC, id DESC',
    );

    return res.status(200).json({
      success: true,
      message: 'Categories fetched successfully',
      data: rows,
    });
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch categories' });
  }
};

const getCategory = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid category id' });
  }

  try {
    const [rows] = await pool.execute('SELECT * FROM product_categories WHERE id = ?', [req.params.id]);

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Category fetched successfully',
      data: rows[0],
    });
  } catch (error) {
    console.error('Get category error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch category' });
  }
};

const createCategory = async (req, res) => {
  const { name, description, image, status } = req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required' });
  }

  try {
    const slug = await createUniqueSlug(req.body.slug || name);
    const [result] = await pool.execute(
      `INSERT INTO product_categories (name, slug, description, image, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        slug,
        description ?? null,
        image ?? null,
        status !== undefined ? normalizeStatus(status) : 1,
      ],
    );
    const [rows] = await pool.execute('SELECT * FROM product_categories WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: rows[0],
    });
  } catch (error) {
    console.error('Create category error:', error);
    return res.status(500).json({ success: false, message: 'Unable to create category' });
  }
};

const updateCategory = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid category id' });
  }

  try {
    const [existing] = await pool.execute('SELECT * FROM product_categories WHERE id = ?', [req.params.id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const current = existing[0];
    const body = req.body || {};
    const { name, description, image, status } = body;
    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Category name cannot be empty' });
    }

    const nextName = name !== undefined ? String(name).trim() : current.name;
    const slugSource = body.slug !== undefined ? body.slug : (name !== undefined ? nextName : current.slug);
    const slug = await createUniqueSlug(slugSource, current.id);
    await pool.execute(
      `UPDATE product_categories
       SET name = ?, slug = ?, description = ?, image = ?, status = ?
       WHERE id = ?`,
      [
        nextName,
        slug,
        description !== undefined ? description : current.description,
        image !== undefined ? image : current.image,
        status !== undefined ? normalizeStatus(status) : current.status,
        current.id,
      ],
    );
    const [rows] = await pool.execute('SELECT * FROM product_categories WHERE id = ?', [current.id]);

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: rows[0],
    });
  } catch (error) {
    console.error('Update category error:', error);
    return res.status(500).json({ success: false, message: 'Unable to update category' });
  }
};

const deleteCategory = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid category id' });
  }

  try {
    const [result] = await pool.execute('DELETE FROM product_categories WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    return res.status(200).json({ success: true, message: 'Category deleted successfully', data: null });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(500).json({ success: false, message: 'Unable to delete category' });
  }
};

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
