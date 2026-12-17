const { pool } = require("../config/database");

const productSelect = `
  SELECT
    p.*,
    p.featured AS is_featured,
    p.brand_type AS brandType,
    b.name AS brand_name,
    c.name AS category
  FROM products p
  LEFT JOIN brands b ON b.id = p.brand_id
  LEFT JOIN product_categories c ON c.id = p.category_id
   WHERE p.deleted_at IS NULL
`;

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createUniqueSlug = async (name) => {
  const baseSlug = slugify(name) || `product-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;

  while (true) {
    const [rows] = await pool.execute(
      "SELECT id FROM products WHERE slug = ? LIMIT 1",
      [slug],
    );

    if (rows.length === 0) {
      return slug;
    }

    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
};

const resolveCategoryId = async (category, categoryId) => {
  if (categoryId) {
    return categoryId;
  }

  if (!category) {
    return null;
  }

  const [rows] = await pool.execute(
    "SELECT id FROM product_categories WHERE name = ? LIMIT 1",
    [category],
  );

  return rows[0]?.id || null;
};

const productTableExists = async () => {
  try {
    await pool.execute("SELECT 1 FROM products LIMIT 1");
    return true;
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return false;
    }

    throw error;
  }
};

const getPublicProducts = async (_req, res) => {
  try {
    const exists = await productTableExists();

    if (!exists) {
      return res.status(200).json({
        success: true,
        message: "No active products are available",
        data: [],
      });
    }

    const [products] = await pool.execute(
      `${productSelect} AND p.status = 1 ORDER BY p.featured DESC, p.created_at DESC`,
    );

    return res.status(200).json({
      success: true,
      message: "Active products fetched successfully",
      data: products,
    });
  } catch (error) {
    console.error("Get public products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products",
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const exists = await productTableExists();

    if (!exists) {
      return res.status(200).json({
        success: true,
        message: "Products table is not available yet.",
        data: [],
      });
    }

    const [products] = await pool.execute(
      `${productSelect} ORDER BY p.created_at DESC`,
    );

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products",
    });
  }
};

const getProduct = async (req, res) => {
  try {
    const exists = await productTableExists();

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const [rows] = await pool.execute(`${productSelect} WHERE p.id = ?`, [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch product",
    });
  }
};

const createProduct = async (req, res) => {
  console.log("====================================");
  console.log("CREATE PRODUCT REQUEST");
  console.log("Method:", req.method);
  console.log("URL:", req.originalUrl);
  console.log("Content-Type:", req.headers["content-type"]);
  console.log("Body:", req.body);
  console.log("====================================");

  try {
    const {
      name,
      brand_id,
      category,
      category_id,
      description,
      image,
      featured,
      is_featured,
      applications,
      brand_type,
      status,
    } = req.body || {};

    console.log("NAME:", name);
    console.log("CATEGORY:", category);

    if (!name || (!category && !category_id)) {
      return res.status(400).json({
        success: false,
        message: "Name and category or category_id are required",
      });
    }

    const resolvedCategoryId = await resolveCategoryId(category, category_id);
    const slug = await createUniqueSlug(req.body.slug || name);
    console.log("========== DB PARAMETERS ==========");

    console.log({
      name,
      slug,
      resolvedCategoryId,
      brand_id,
      brand_type,
      description,
      image,
      applications,
      featured,
      is_featured,
      status,
    });

    console.log("===================================");
    const [result] = await pool.execute(
      `INSERT INTO products
        (name, slug, category_id, brand_id, brand_type, description, image, applications, featured, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        slug,
        resolvedCategoryId ?? 1,
        brand_id ?? null,
        brand_type || "Own",
        description || null,
        image || null,
        JSON.stringify(applications || []),
        featured ?? is_featured ?? false,
        status !== undefined ? status : false,
      ],
    );

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: {
        id: result.insertId,
        ...req.body,
        slug,
        category_id: resolvedCategoryId,
        featured: featured ?? is_featured ?? false,
      },
    });
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create product",
      error: error.message,
      code: error.code,
      sqlMessage: error.sqlMessage,
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const exists = await productTableExists();

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const [rows] = await pool.execute(`${productSelect} WHERE p.id = ?`, [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const {
      name,
      brand_id,
      category,
      category_id,
      description,
      image,
      featured,
      is_featured,
      applications,
      brand_type,
      status,
    } = req.body;

    const resolvedCategoryId = await resolveCategoryId(
      category,
      category_id !== undefined ? category_id : rows[0].category_id,
    );

    await pool.execute(
      `UPDATE products
       SET name = ?, slug = ?, category_id = ?, brand_id = ?, brand_type = ?, description = ?, image = ?, applications = ?, featured = ?, status = ?
       WHERE id = ?`,
      [
        name || rows[0].name,
        req.body.slug || rows[0].slug,
        resolvedCategoryId,
        brand_id !== undefined ? brand_id : rows[0].brand_id,
        brand_type || rows[0].brand_type,
        description !== undefined ? description : rows[0].description,
        image !== undefined ? image : rows[0].image,
        applications !== undefined
          ? JSON.stringify(applications)
          : rows[0].applications,
        featured ?? is_featured ?? rows[0].featured,
        status !== undefined ? status : rows[0].status,
        req.params.id,
      ],
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: {
        id: Number(req.params.id),
        ...rows[0],
        ...req.body,
      },
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update product",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const exists = await productTableExists();

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // const [result] = await pool.execute("DELETE FROM products WHERE id = ?", [
    //   req.params.id,
    // ]);

    const [result] = await pool.execute(
      `UPDATE products 
   SET status = 0, deleted_at = NOW()
   WHERE id = ?`,
      [req.params.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: null,
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete product",
    });
  }
};

const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    // const {status} =  req.body || {};
    if (!id) {
      return res.status(400).json({
        status: 0,
        success: false,
        message: "Product ID is required",
      });
    }
    const [productRows] = await pool.execute(
      "SELECT * FROM products WHERE id = ? AND deleted_at IS NULL LIMIT 1",
      [id],
    );

    if (productRows.length === 0) {
      return res.status(200).json({
        status: 0,
        success: false,
        message: "Product not found",
      });
    }
    const newStatus = productRows[0].status === 1 ? 0 : 1;

    console.log("Product is Activated Sucessfully", newStatus);
    await pool.execute("UPDATE products SET status = ? where id = ?", [
      newStatus,
      id,
    ]);

    return res.status(200).json({
      status: 1,
      success: true,
      message:
        newStatus === 1
          ? "Product is Activated Sucessfully"
          : "Product is Deactivated Successfully",
      data: Number(id),
      status: newStatus,
    });
  } catch (error) {
    console.error("Enable to Update:", error);

    return res.status(200).json({
      status: 0,
      success: false,
      message: "Enable to Update ",
    });
  }
};

const updateFeaturedStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        status: 0,
        success: false,
        message: "ID is required",
      });
    }

    const [featuredRows] = await pool.execute(
      "SELECT * FROM products WHERE id = ? LIMIT 1",
      [id],
    );

    if (featuredRows.length === 0) {
      return res.status(200).json({
        status: 0,
        success: false,
        message: "id not found",
      });
    }

    const newFeaturedStatus = featuredRows[0].featured === 1 ? 0 : 1;

    await pool.execute("UPDATE PRODUCTS SET featured = ? WHERE id = ? ", [
      newFeaturedStatus,
      id,
    ]);

    return res.status(200).json({
      status: 1,
      success: true,
      message:
        newFeaturedStatus === 1
          ? "Featured Updated Sucessfully"
          : "Featured Removed Successfully",
      data: Number(id),
      featured: newFeaturedStatus,
    });

    console.log("Featured Rows:", featuredRows);
  } catch (error) {
    console.error("Enable to Update:", error);

    return res.status(200).json({
      status: 0,
      success: false,
      message: "Enable to Update ",
    });
  }
};

module.exports = {
  getPublicProducts,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateFeaturedStatus,
};
