require('dotenv').config();

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET;

if (nodeEnv === 'production' && !jwtSecret) {
  throw new Error('JWT_SECRET is required in production');
}

module.exports = {
  port: process.env.PORT || 7500,
  nodeEnv,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 54321,
    database: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: '24h'
  },
  uploadDir: process.env.UPLOAD_DIR || './uploads'
};
