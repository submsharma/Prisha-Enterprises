const { pool } = require('../config/database');

const validId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;
const slugify = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const createUniqueSlug = async (value, excludeId = null) => {
  const baseSlug = slugify(value) || `project-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;

  while (true) {
    const sql = excludeId
      ? 'SELECT id FROM projects WHERE slug = ? AND id != ? LIMIT 1'
      : 'SELECT id FROM projects WHERE slug = ? LIMIT 1';
    const params = excludeId ? [slug, excludeId] : [slug];
    const [rows] = await pool.execute(sql, params);

    if (!rows.length) return slug;
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
};

const parseArray = (value) => {
  const normalize = (items) =>
    items.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
  if (Array.isArray(value)) return normalize(value);
  if (typeof value !== 'string' || !value.trim()) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? normalize(parsed) : [];
  } catch {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
};

const serializeProject = (project) => {
  const photos = parseArray(project.photos);
  return {
    ...project,
    photos: photos.length ? photos : (project.cover_image ? [project.cover_image] : []),
    services: parseArray(project.services),
  };
};

const projectPhotos = (req, existingPhotos = []) => {
  const baseUrl = (process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
  const uploadedPhotos = (req.files || []).map(
    (file) => `${baseUrl}/uploads/projects/${file.filename}`,
  );
  return [...existingPhotos, ...uploadedPhotos];
};

const getPublicProjects = async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM projects WHERE status = 1 ORDER BY created_at DESC, id DESC',
    );
    return res.status(200).json({
      success: true,
      message: 'Projects fetched successfully',
      data: rows.map(serializeProject),
    });
  } catch (error) {
    console.error('Get public projects error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch projects' });
  }
};

const getAdminProjects = async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM projects ORDER BY created_at DESC, id DESC',
    );
    return res.status(200).json({
      success: true,
      message: 'Projects fetched successfully',
      data: rows.map(serializeProject),
    });
  } catch (error) {
    console.error('Get admin projects error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch projects' });
  }
};

const validateProject = (body, photos) => {
  const required = ['title', 'category', 'location', 'duration'];
  const missing = required.find((field) => !String(body[field] || '').trim());
  if (missing) return `Project ${missing} is required`;
  if (!photos.length) return 'Upload at least one project photo';
  if (photos.length > 10) return 'A project can have up to 10 photos';
  return null;
};

const createProject = async (req, res) => {
  const photos = projectPhotos(req);
  const validationError = validateProject(req.body || {}, photos);
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  try {
    const slug = await createUniqueSlug(req.body.title);
    const [result] = await pool.execute(
      `INSERT INTO projects
        (title, slug, category, location, duration, description, cover_image, photos, services, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        String(req.body.title).trim(),
        slug,
        String(req.body.category).trim(),
        String(req.body.location).trim(),
        String(req.body.duration).trim(),
        String(req.body.description || '').trim(),
        photos[0] || null,
        JSON.stringify(photos),
        JSON.stringify(parseArray(req.body.services)),
      ],
    );
    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: serializeProject(rows[0]),
    });
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ success: false, message: 'Unable to create project' });
  }
};

const updateProject = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid project id' });
  }

  try {
    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const current = serializeProject(rows[0]);
    const existingPhotos = parseArray(req.body.existingPhotos);
    const photos = projectPhotos(req, existingPhotos);
    const body = req.body || {};
    const next = {
      title: body.title !== undefined ? String(body.title).trim() : current.title,
      category: body.category !== undefined ? String(body.category).trim() : current.category,
      location: body.location !== undefined ? String(body.location).trim() : current.location,
      duration: body.duration !== undefined ? String(body.duration).trim() : current.duration,
      description: body.description !== undefined ? String(body.description).trim() : current.description,
      services: body.services !== undefined ? parseArray(body.services) : current.services,
    };

    const validationError = validateProject(next, photos);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    const slug = next.title === current.title
      ? current.slug
      : await createUniqueSlug(next.title, current.id);
    await pool.execute(
      `UPDATE projects
       SET title = ?, slug = ?, category = ?, location = ?, duration = ?, description = ?, cover_image = ?, photos = ?, services = ?
       WHERE id = ?`,
      [
        next.title,
        slug,
        next.category,
        next.location,
        next.duration,
        next.description,
        photos[0] || null,
        JSON.stringify(photos),
        JSON.stringify(next.services),
        req.params.id,
      ],
    );
    const [updatedRows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: serializeProject(updatedRows[0]),
    });
  } catch (error) {
    console.error('Update project error:', error);
    return res.status(500).json({ success: false, message: 'Unable to update project' });
  }
};

const deleteProject = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid project id' });
  }

  try {
    const [result] = await pool.execute('DELETE FROM projects WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: null,
    });
  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({ success: false, message: 'Unable to delete project' });
  }
};

module.exports = {
  getPublicProjects,
  getAdminProjects,
  createProject,
  updateProject,
  deleteProject,
};
