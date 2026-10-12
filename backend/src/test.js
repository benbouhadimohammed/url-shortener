
import db from './config/db.js';

async function testConnection() {
  try {
    const result = await db.query('SELECT NOW()');
    console.log('✅ Connected! Server time:', result.rows[0].now);
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
  } finally {
    await db.end();
  }
}

async function testTable() {
  try {
    const result = await db.query('SELECT * FROM urls LIMIT 5');
    console.log('Table data:', result.rows);
  } catch (err) {
    console.error('Query failed:', err.message);
  } finally {
    await db.end();
  }
}


testConnection();
testTable();




