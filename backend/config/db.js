const { Pool } = require("pg");

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString:
        process.env.DATABASE_URL,

      ssl: {
        rejectUnauthorized: false,
      },
    }
  : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password:
        process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
    };

const pool = new Pool(poolConfig);

pool.on("connect", () => {
  console.log(
    "Connected to PostgreSQL"
  );
});

pool.on("error", (error) => {
  console.error(
    "Unexpected PostgreSQL error:",
    error
  );
});

module.exports = pool;