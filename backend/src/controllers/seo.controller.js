const { pool } = require('../config/database');

const allowedPageKeys = new Set([
  'home',
  'about',
  'products',
  'brands',
  'interior-solutions',
  'contracting',
  'projects',
  'contact',
]);

const getSeoSettings = async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT page_key, meta_title, meta_description, keywords, updated_at
       FROM seo_settings
       ORDER BY page_key`,
    );

    return res.status(200).json({
      success: true,
      message: 'SEO settings fetched successfully',
      data: rows,
    });
  } catch (error) {
    console.error('Get SEO settings error:', error);
    return res.status(500).json({ success: false, message: 'Unable to load SEO settings' });
  }
};

const saveSeoSettings = async (req, res) => {
  const { pageKey } = req.params;
  if (!allowedPageKeys.has(pageKey)) {
    return res.status(404).json({ success: false, message: 'SEO page not found' });
  }

  const body = req.body || {};
  const metaTitle = typeof body.meta_title === 'string' ? body.meta_title.trim() : '';
  const metaDescription =
    typeof body.meta_description === 'string' ? body.meta_description.trim() : '';
  const keywords = typeof body.keywords === 'string' ? body.keywords.trim() : '';

  if (!metaTitle || metaTitle.length > 70) {
    return res.status(400).json({
      success: false,
      message: 'Search title is required and must be 70 characters or fewer',
    });
  }
  if (!metaDescription || metaDescription.length > 160) {
    return res.status(400).json({
      success: false,
      message: 'Search description is required and must be 160 characters or fewer',
    });
  }
  if (keywords.length > 1000) {
    return res.status(400).json({
      success: false,
      message: 'Target keywords must be 1000 characters or fewer',
    });
  }

  try {
    await pool.execute(
      `INSERT INTO seo_settings (page_key, meta_title, meta_description, keywords)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         meta_title = VALUES(meta_title),
         meta_description = VALUES(meta_description),
         keywords = VALUES(keywords)`,
      [pageKey, metaTitle, metaDescription, keywords],
    );
    const [rows] = await pool.execute(
      `SELECT page_key, meta_title, meta_description, keywords, updated_at
       FROM seo_settings
       WHERE page_key = ?`,
      [pageKey],
    );

    return res.status(200).json({
      success: true,
      message: 'SEO settings saved successfully',
      data: rows[0],
    });
  } catch (error) {
    console.error('Save SEO settings error:', error);
    return res.status(500).json({ success: false, message: 'Unable to save SEO settings' });
  }
};

module.exports = {
  getSeoSettings,
  saveSeoSettings,
};
