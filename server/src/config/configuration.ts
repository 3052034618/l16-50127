export default () => ({
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'saas_platform',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'saas-jwt-secret-2024',
    expiresIn: '7d',
  },
  platformDomain: process.env.PLATFORM_DOMAIN || 'localhost:3000',
  freeQuota: parseInt(process.env.FREE_QUOTA || '1000', 10),
  port: parseInt(process.env.PORT || '3000', 10),
});
