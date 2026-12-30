# Backend setup

1. Run `sql/schema.sql` in MySQL Workbench or with the MySQL command-line client. It creates the `prisha_enterprises` database and all tables used by the API. If the database already exists, run the script again to add the SEO settings table; existing SEO values are preserved.
2. Copy `.env.example` to `.env` and set the MySQL connection values, a unique random `JWT_SECRET`, and the admin's `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Use an admin password of at least 12 characters. Do not commit `.env`.
3. From the `backend` directory, run `npm run create-admin` to create the admin account. The password is stored as a bcrypt hash; rerunning the command for an existing email fails rather than changing its password.
4. Run `npm run dev` to start the API. Open `/admin/login` in the frontend and sign in with the configured admin email and password.

The admin login API endpoint is `POST /api/admin/auth/login`.

Use **SEO** in the admin sidebar to edit the search title, description, and target keywords for each public page. Google does not use meta keywords for rankings; include target phrases naturally in useful page content as well.

Use **Admin Users** to create standard Admin accounts, edit their name/email or reset their password, and activate/deactivate access. Only an active Super Admin can use these APIs; passwords are stored as bcrypt hashes.
