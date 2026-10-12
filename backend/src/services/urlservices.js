import redisClient from '../config/redis.js';
import { findUrlByCode } from '../models/urlModel.js';

const CACHE_TTL_SECONDS = 86400; 

export const getUrlByCodeCached = async (code) => {
  const cacheKey = `url:${code}`;

  const cachedUrl = await redisClient.get(cacheKey);
  if (cachedUrl) {
    return { original_url: cachedUrl };
  }

  const record = await findUrlByCode(code);

  if (record) {
    await redisClient.setEx(cacheKey, CACHE_TTL_SECONDS, record.original_url);
  }

  return record;
};