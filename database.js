const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'testing',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432
});

pool.on('connect', () => {
  console.log('Postgres database is connected successfully');
});

module.exports = {
  query(text, params, callback) {
    if (typeof params === 'function') {
      return pool.query(text)
        .then((result) => params(null, result.rows, result))
        .catch((error) => params(error));
    }
    return pool.query(text, params)
      .then((result) => callback(null, result.rows, result))
      .catch((error) => callback(error));
  }
};
