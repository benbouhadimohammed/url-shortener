import { createUrlRecord, updateShortCode, findUrlByCode } from '../models/urlmodel.js';
import {isValidUrl, encodeBase62} from '../utils/urlutils.js';
import { getUrlByCodeCached } from '../services/urlservices.js';
import redisClient from '../config/redis.js';
import db from '../config/db.js';
import { getUrlStats } from '../models/urlmodel.js';

export const getAnalytics = async (req, res) => {
  try {
    const { code } = req.params;
    const stats = await getUrlStats(code);

    if (!stats) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    return res.json({
      shortCode: stats.code,
      originalUrl: stats.original_url,
      clicks: stats.click_count,
      lastAccessedAt: stats.last_accessed_at,
      createdAt: stats.created_at
    });
  } catch (err) {
    console.error('Analytics error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

export const shortenUrl = async (req, res) => {
  try {
    let { originalUrl, customAlias } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: 'URL is required' });
    }

    originalUrl = originalUrl.trim();
    if (!/^https?:\/\//i.test(originalUrl)) {
      originalUrl = `https://${originalUrl}`;
    }

    try {
      new URL(originalUrl);
    } catch {
      return res.status(400).json({ error: 'Valid HTTP/HTTPS URL is required' });
    }

    let shortCode;

    if (customAlias) {
      customAlias = customAlias.trim().toLowerCase();
      
      if (!/^[a-z0-9-_]+$/.test(customAlias)) {
        return res.status(400).json({ error: 'Custom alias can only contain letters, numbers, dashes, and underscores.' });
      }

      const checkQuery = 'SELECT id FROM urls WHERE code = $1 OR custom_alias = $1';
      const existing = await db.query(checkQuery, [customAlias]);
      
      if (existing.rows.length > 0) {
        return res.status(400).json({ error: 'This custom alias is already taken.' });
      }

      shortCode = customAlias;
      const insertQuery = 'INSERT INTO urls (original_url, code, custom_alias) VALUES ($1, $2, $3) RETURNING id, clicks';
      const result = await db.query(insertQuery, [originalUrl, shortCode, customAlias]);

      return res.status(201).json({
        success: true,
        shortCode,
        clicks: result.rows[0].clicks
      });
    } else {
     
      const insertQuery = 'INSERT INTO urls (original_url) VALUES ($1) RETURNING id, clicks';
      const result = await db.query(insertQuery, [originalUrl]);
      const id = result.rows[0].id;

      shortCode = encodeBase62(id);

      const updateQuery = 'UPDATE urls SET code = $1 WHERE id = $2';
      await db.query(updateQuery, [shortCode, id]);

      return res.status(201).json({
        success: true,
        shortCode,
        clicks: result.rows[0].clicks
      });
    }
  } catch (err) {
    console.error('Shorten error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};


export const redirectUrl = async (req, res) => {
  try {
    const { code } = req.params;
    const cacheKey = `url:${code}`;

    const cachedUrl = await redisClient.get(cacheKey);
    if (cachedUrl) {
      console.log('⚡ Serving from Redis Cache');
      return res.redirect(302, cachedUrl);
    }

    console.log('🗄️ Serving from PostgreSQL');
    const record = await findUrlByCode(code);

    if (!record) {
      return res.status(404).send('Short URL not found');
    }

    let targetUrl = record.original_url;
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = `https://${targetUrl}`;
    }

    await redisClient.setEx(cacheKey, 86400, targetUrl);

    return res.redirect(302, targetUrl);
  } catch (err) {
    console.error('Redirect error:', err);
    return res.status(500).send('Internal server error');
  }
};