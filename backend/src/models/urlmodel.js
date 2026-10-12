import db from '../config/db.js';


export const createUrlRecord = async (originalUrl) => {
  const result = await db.query(
    'INSERT INTO urls (original_url) VALUES ($1) RETURNING id',
    [originalUrl]
  );
  return result.rows[0].id;
};

export const updateShortCode = async (id, shortCode) => {
  const result = await db.query(
    'UPDATE urls SET short_code = $1 WHERE id = $2 RETURNING *',
    [shortCode, id]
  );
  return result.rows[0];
};

export const findUrlByCode = async (shortCode) => {
  const result = await db.query(
    'SELECT original_url FROM urls WHERE short_code = $1',
    [shortCode]
  );
  return result.rows[0] || null;
};

export const getUrlStats = async (code) => {
  const result = await db.query(
    'SELECT code, original_url, click_count, last_accessed_at, created_at FROM urls WHERE code = $1',
    [code]
  );
  return result.rows[0];
};

export const incrementClickCount = async (code) => {
  const query = `
    UPDATE urls 
    SET click_count = click_count + 1, 
        last_accessed_at = NOW() 
    WHERE code = $1;
  `;
  await db.query(query, [code]);
};