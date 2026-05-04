const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'Utsweb2',
  password: 'qwerty',
  port: 5432,
});

module.exports = pool;