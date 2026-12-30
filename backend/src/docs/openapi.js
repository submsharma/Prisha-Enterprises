const jsonResponse = (description) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ApiResponse' },
    },
  },
});

const requestBody = (schema, contentType = 'application/json') => ({
  required: true,
  content: {
    [contentType]: {
      schema: { $ref: `#/components/schemas/${schema}` },
    },
  },
});

const idParameter = (name = 'id', description = 'Record ID') => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'integer', minimum: 1 },
});

const apiResponses = (successCode, successDescription, otherCodes = ['400', '500']) => ({
  [successCode]: jsonResponse(successDescription),
  ...Object.fromEntries(
    otherCodes.map((code) => [code, jsonResponse(code === '401' ? 'Authentication required or invalid token' : 'Request failed')]),
  ),
});

const adminSecurity = [{ bearerAuth: [] }];

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Prisha Enterprises API',
    version: '1.0.0',
    description: 'Public and admin APIs for Prisha Enterprises.',
  },
  servers: [{ url: '/api', description: 'Current API server' }],
  tags: [
    { name: 'System' },
    { name: 'Authentication' },
    { name: 'Enquiries' },
    { name: 'Products' },
    { name: 'Categories' },
    { name: 'Brands' },
    { name: 'Projects' },
    { name: 'SEO' },
    { name: 'Admin Users' },
  ],
  paths: {
    '/': {
      get: {
        tags: ['System'],
        summary: 'API welcome endpoint',
        operationId: 'getApiRoot',
        responses: { 200: jsonResponse('API is available') },
      },
    },
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Check API health',
        operationId: 'getApiHealth',
        responses: { 200: jsonResponse('API health status') },
      },
    },
    '/seo': {
      get: {
        tags: ['SEO'],
        summary: 'Get public page SEO settings',
        operationId: 'getPublicSeoSettings',
        responses: apiResponses('200', 'SEO settings fetched', ['500']),
      },
    },
    '/seo/admin': {
      get: {
        tags: ['SEO'],
        summary: 'List page SEO settings for administrators',
        operationId: 'getAdminSeoSettings',
        security: adminSecurity,
        responses: apiResponses('200', 'SEO settings fetched', ['401', '500']),
      },
    },
    '/seo/admin/{pageKey}': {
      put: {
        tags: ['SEO'],
        summary: 'Save SEO settings for a public page',
        operationId: 'saveSeoSettings',
        security: adminSecurity,
        parameters: [{
          name: 'pageKey',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            enum: ['home', 'about', 'products', 'brands', 'interior-solutions', 'contracting', 'projects', 'contact'],
          },
        }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['meta_title', 'meta_description'],
                properties: {
                  meta_title: { type: 'string', maxLength: 70 },
                  meta_description: { type: 'string', maxLength: 160 },
                  keywords: { type: 'string', maxLength: 1000 },
                },
              },
            },
          },
        },
        responses: apiResponses('200', 'SEO settings saved', ['400', '401', '404', '500']),
      },
    },
    '/admin/users': {
      get: {
        tags: ['Admin Users'],
        summary: 'List administrator accounts',
        operationId: 'getAdminUsers',
        security: adminSecurity,
        responses: apiResponses('200', 'Administrator accounts fetched', ['401', '403', '500']),
      },
      post: {
        tags: ['Admin Users'],
        summary: 'Create an administrator account',
        operationId: 'createAdminUser',
        security: adminSecurity,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', maxLength: 150 },
                  email: { type: 'string', format: 'email', maxLength: 190 },
                  password: { type: 'string', minLength: 12, maxLength: 72 },
                },
              },
            },
          },
        },
        responses: apiResponses('201', 'Administrator account created', ['400', '401', '403', '409', '500']),
      },
    },
    '/admin/users/{id}': {
      put: {
        tags: ['Admin Users'],
        summary: 'Update an administrator account',
        operationId: 'updateAdminUser',
        security: adminSecurity,
        parameters: [idParameter('id', 'Administrator account ID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email'],
                properties: {
                  name: { type: 'string', maxLength: 150 },
                  email: { type: 'string', format: 'email', maxLength: 190 },
                  password: { type: 'string', minLength: 12, maxLength: 72 },
                },
              },
            },
          },
        },
        responses: apiResponses('200', 'Administrator account updated', ['400', '401', '403', '404', '409', '500']),
      },
    },
    '/admin/users/{id}/status': {
      patch: {
        tags: ['Admin Users'],
        summary: 'Activate or deactivate an administrator account',
        operationId: 'updateAdminUserStatus',
        security: adminSecurity,
        parameters: [idParameter('id', 'Administrator account ID')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: { status: { type: 'boolean' } },
              },
            },
          },
        },
        responses: apiResponses('200', 'Administrator status updated', ['400', '401', '403', '404', '409', '500']),
      },
    },
    '/admin/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Sign in as an administrator',
        operationId: 'adminLogin',
        requestBody: requestBody('LoginRequest'),
        responses: {
          ...apiResponses('200', 'Login successful', ['400', '401', '403', '500']),
        },
      },
    },
    '/products': {
      get: {
        tags: ['Products'],
        summary: 'List active products for the public catalogue',
        operationId: 'getPublicProducts',
        responses: apiResponses('200', 'Active products fetched', ['500']),
      },
    },
    '/enquiries': {
      post: {
        tags: ['Enquiries'],
        summary: 'Submit a public enquiry',
        operationId: 'createEnquiry',
        requestBody: requestBody('EnquiryRequest'),
        responses: apiResponses('201', 'Enquiry submitted', ['400', '500']),
      },
    },
    '/admin/enquiries': {
      get: {
        tags: ['Enquiries'],
        summary: 'List enquiries',
        operationId: 'getEnquiries',
        security: adminSecurity,
        responses: apiResponses('200', 'Enquiries fetched', ['401', '500']),
      },
    },
    '/admin/enquiries/{id}/status': {
      patch: {
        tags: ['Enquiries'],
        summary: 'Update enquiry status',
        operationId: 'updateEnquiryStatus',
        security: adminSecurity,
        parameters: [idParameter('id', 'Enquiry ID')],
        requestBody: requestBody('EnquiryStatusRequest'),
        responses: apiResponses('200', 'Enquiry status updated', ['400', '401', '404', '500']),
      },
    },
    '/admin/products': {
      get: {
        tags: ['Products'],
        summary: 'List products',
        operationId: 'getProducts',
        security: adminSecurity,
        responses: apiResponses('200', 'Products fetched', ['401', '500']),
      },
      post: {
        tags: ['Products'],
        summary: 'Create a product',
        description: 'Provide either category or category_id along with the product name.',
        operationId: 'createProduct',
        security: adminSecurity,
        requestBody: requestBody('ProductRequest'),
        responses: apiResponses('201', 'Product created', ['400', '401', '500']),
      },
    },
    '/admin/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get a product',
        operationId: 'getProduct',
        security: adminSecurity,
        parameters: [idParameter('id', 'Product ID')],
        responses: apiResponses('200', 'Product fetched', ['401', '404', '500']),
      },
    },
    '/admin/products/upload-image': {
      post: {
        tags: ['Products'],
        summary: 'Upload a product image',
        operationId: 'uploadProductImage',
        security: adminSecurity,
        requestBody: requestBody('ProductImageUpload', 'multipart/form-data'),
        responses: apiResponses('201', 'Image uploaded', ['400', '401', '500']),
      },
    },
    '/admin/products/update/{id}': {
      post: {
        tags: ['Products'],
        summary: 'Update a product',
        operationId: 'updateProduct',
        security: adminSecurity,
        parameters: [idParameter('id', 'Product ID')],
        requestBody: requestBody('ProductUpdateRequest'),
        responses: apiResponses('200', 'Product updated', ['401', '404', '500']),
      },
    },
    '/admin/products/delete/{id}': {
      post: {
        tags: ['Products'],
        summary: 'Delete a product',
        description: 'Soft-deletes the product.',
        operationId: 'deleteProduct',
        security: adminSecurity,
        parameters: [idParameter('id', 'Product ID')],
        responses: apiResponses('200', 'Product deleted', ['401', '404', '500']),
      },
    },
    '/admin/products/status/{id}': {
      post: {
        tags: ['Products'],
        summary: 'Toggle product active status',
        operationId: 'updateProductStatus',
        security: adminSecurity,
        parameters: [idParameter('id', 'Product ID')],
        responses: apiResponses('200', 'Product status toggled', ['401']),
      },
    },
    '/admin/products/featured/{id}': {
      post: {
        tags: ['Products'],
        summary: 'Toggle featured product status',
        operationId: 'updateFeaturedStatus',
        security: adminSecurity,
        parameters: [idParameter('id', 'Product ID')],
        responses: apiResponses('200', 'Featured status toggled', ['401']),
      },
    },
    '/admin/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List categories',
        operationId: 'getCategories',
        security: adminSecurity,
        responses: apiResponses('200', 'Categories fetched', ['401', '500']),
      },
      post: {
        tags: ['Categories'],
        summary: 'Create a category',
        operationId: 'createCategory',
        security: adminSecurity,
        requestBody: requestBody('CategoryRequest'),
        responses: apiResponses('201', 'Category created', ['400', '401', '500']),
      },
    },
    '/admin/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Get a category',
        operationId: 'getCategory',
        security: adminSecurity,
        parameters: [idParameter('id', 'Category ID')],
        responses: apiResponses('200', 'Category fetched', ['400', '401', '404', '500']),
      },
      put: {
        tags: ['Categories'],
        summary: 'Update a category',
        operationId: 'updateCategory',
        security: adminSecurity,
        parameters: [idParameter('id', 'Category ID')],
        requestBody: requestBody('CategoryUpdateRequest'),
        responses: apiResponses('200', 'Category updated', ['400', '401', '404', '500']),
      },
      delete: {
        tags: ['Categories'],
        summary: 'Delete a category',
        operationId: 'deleteCategory',
        security: adminSecurity,
        parameters: [idParameter('id', 'Category ID')],
        responses: apiResponses('200', 'Category deleted', ['400', '401', '404', '500']),
      },
    },
    '/admin/brands': {
      get: {
        tags: ['Brands'],
        summary: 'List brands',
        operationId: 'getBrands',
        security: adminSecurity,
        responses: apiResponses('200', 'Brands fetched', ['401', '500']),
      },
      post: {
        tags: ['Brands'],
        summary: 'Create a brand',
        operationId: 'createBrand',
        security: adminSecurity,
        requestBody: requestBody('BrandRequest'),
        responses: apiResponses('201', 'Brand created', ['400', '401', '409', '500']),
      },
    },
    '/brands': {
      get: {
        tags: ['Brands'],
        summary: 'List public brands and their active product counts',
        operationId: 'getPublicBrands',
        responses: apiResponses('200', 'Brands fetched', ['500']),
      },
    },
    '/admin/brands/{id}': {
      put: {
        tags: ['Brands'],
        summary: 'Update a brand',
        operationId: 'updateBrand',
        security: adminSecurity,
        parameters: [idParameter('id', 'Brand ID')],
        requestBody: requestBody('BrandRequest'),
        responses: apiResponses('200', 'Brand updated', ['400', '401', '404', '409', '500']),
      },
      delete: {
        tags: ['Brands'],
        summary: 'Delete a brand',
        operationId: 'deleteBrand',
        security: adminSecurity,
        parameters: [idParameter('id', 'Brand ID')],
        responses: apiResponses('200', 'Brand deleted', ['400', '401', '404', '409', '500']),
      },
    },
    '/projects': {
      get: {
        tags: ['Projects'],
        summary: 'List public projects',
        operationId: 'getPublicProjects',
        responses: apiResponses('200', 'Projects fetched', ['500']),
      },
    },
    '/admin/projects': {
      get: {
        tags: ['Projects'],
        summary: 'List all projects for administration',
        operationId: 'getAdminProjects',
        security: adminSecurity,
        responses: apiResponses('200', 'Projects fetched', ['401', '500']),
      },
      post: {
        tags: ['Projects'],
        summary: 'Create a project with photos',
        operationId: 'createProject',
        security: adminSecurity,
        requestBody: requestBody('ProjectUploadRequest', 'multipart/form-data'),
        responses: apiResponses('201', 'Project created', ['400', '401', '500']),
      },
    },
    '/admin/projects/{id}': {
      put: {
        tags: ['Projects'],
        summary: 'Update a project and its photos',
        operationId: 'updateProject',
        security: adminSecurity,
        parameters: [idParameter('id', 'Project ID')],
        requestBody: requestBody('ProjectUpdateRequest', 'multipart/form-data'),
        responses: apiResponses('200', 'Project updated', ['400', '401', '404', '500']),
      },
      delete: {
        tags: ['Projects'],
        summary: 'Delete a project',
        operationId: 'deleteProject',
        security: adminSecurity,
        parameters: [idParameter('id', 'Project ID')],
        responses: apiResponses('200', 'Project deleted', ['400', '401', '404', '500']),
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Log in, copy the returned token, and enter it here.',
      },
    },
    schemas: {
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          data: {},
          notificationSent: { type: 'boolean' },
        },
        additionalProperties: true,
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', format: 'password' },
        },
      },
      EnquiryRequest: {
        type: 'object',
        required: ['name', 'phone', 'requirement'],
        properties: {
          name: { type: 'string', maxLength: 150 },
          phone: { type: 'string', maxLength: 30 },
          email: { type: 'string', format: 'email', maxLength: 150 },
          location: { type: 'string', maxLength: 150 },
          requirement: { type: 'string', maxLength: 100 },
          message: { type: 'string', maxLength: 5000 },
        },
      },
      EnquiryStatusRequest: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'],
          },
        },
      },
      ProductRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          slug: { type: 'string' },
          category: { type: 'string', description: 'Required unless category_id is provided.' },
          category_id: { type: 'integer', description: 'Required unless category is provided.' },
          brand_id: { type: 'integer', nullable: true },
          brand_type: { type: 'string', example: 'Own' },
          description: { type: 'string', nullable: true },
          image: { type: 'string', nullable: true },
          applications: { type: 'array', items: { type: 'string' } },
          featured: { type: 'boolean' },
          is_featured: { type: 'boolean', description: 'Alias for featured.' },
          status: { type: 'boolean' },
        },
      },
      ProductUpdateRequest: {
        type: 'object',
        description: 'All fields are optional; unchanged values are retained.',
        properties: {
          name: { type: 'string' },
          slug: { type: 'string' },
          category: { type: 'string', description: 'Used unless category_id is provided.' },
          category_id: { type: 'integer', description: 'Used unless category is provided.' },
          brand_id: { type: 'integer', nullable: true },
          brand_type: { type: 'string' },
          description: { type: 'string', nullable: true },
          image: { type: 'string', nullable: true },
          applications: { type: 'array', items: { type: 'string' } },
          featured: { type: 'boolean' },
          is_featured: { type: 'boolean', description: 'Alias for featured.' },
          status: { type: 'boolean' },
        },
      },
      ProductImageUpload: {
        type: 'object',
        required: ['image'],
        properties: {
          image: { type: 'string', format: 'binary' },
        },
      },
      CategoryRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', maxLength: 150 },
          slug: { type: 'string' },
          description: { type: 'string', nullable: true },
          image: { type: 'string', nullable: true },
          status: { oneOf: [{ type: 'boolean' }, { type: 'integer', enum: [0, 1] }] },
        },
      },
      CategoryUpdateRequest: {
        type: 'object',
        description: 'All fields are optional; unchanged values are retained.',
        properties: {
          name: { type: 'string', maxLength: 150 },
          slug: { type: 'string' },
          description: { type: 'string', nullable: true },
          image: { type: 'string', nullable: true },
          status: { oneOf: [{ type: 'boolean' }, { type: 'integer', enum: [0, 1] }] },
        },
      },
      BrandRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
        },
      },
      ProjectUploadRequest: {
        type: 'object',
        required: ['title', 'category', 'location', 'duration'],
        properties: {
          title: { type: 'string' },
          category: { type: 'string' },
          location: { type: 'string' },
          duration: { type: 'string' },
          description: { type: 'string' },
          services: { type: 'string', description: 'JSON-encoded array of service names.' },
          existingPhotos: { type: 'string', description: 'JSON-encoded array of retained photo URLs.' },
          images: {
            type: 'array',
            maxItems: 10,
            items: { type: 'string', format: 'binary' },
            description: 'Up to 10 image files, 5 MB each. Create requires at least one photo.',
          },
        },
      },
      ProjectUpdateRequest: {
        type: 'object',
        description: 'All fields are optional; the request must retain or upload at least one photo.',
        properties: {
          title: { type: 'string' },
          category: { type: 'string' },
          location: { type: 'string' },
          duration: { type: 'string' },
          description: { type: 'string' },
          services: { type: 'string', description: 'JSON-encoded array of service names.' },
          existingPhotos: { type: 'string', description: 'JSON-encoded array of retained photo URLs.' },
          images: {
            type: 'array',
            maxItems: 10,
            items: { type: 'string', format: 'binary' },
            description: 'Up to 10 image files, 5 MB each.',
          },
        },
      },
    },
  },
};
