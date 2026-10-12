import { Pool } from 'pg';

const db = new Pool({
  user: process.env.DB_USER || 'postgres',         
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'url_shortener', 
  password: process.env.DB_PASSWORD || 'postgremohammed', 
  port: Number(process.env.DB_PORT) || 5432,
});
export default db;