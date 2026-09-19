require('dotenv').config();
const morgan = require("morgan");
const app = require('./app');

const {
  testDatabaseConnection
} = require('./config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {

  try {

    await testDatabaseConnection();

    app.listen(PORT, () => {

      console.log(
        `🚀 Prisha Enterprises API running on http://localhost:${PORT}`
      );

    });

  } catch (error) {

    console.error(
      '❌ Unable to start server:',
      error.message
    );

    process.exit(1);
  }
};

startServer();