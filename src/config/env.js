require('dotenv').config();

module.exports = {
  port: process.env.PORT || 7500,
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 54321,
    database: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'cnt-label-jwt-secret-2026',
    expiresIn: '24h'
  },
  uploadDir: process.env.UPLOAD_DIR || './uploads'
};
