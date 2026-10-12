
const BASE62_CHARSET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';


export const isValidUrl = (urlString) => {
  if (typeof urlString !== 'string') return false;
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};


export const encodeBase62 = (id) => {
  if (id === 0) return BASE62_CHARSET[0];

  const buildCode = (num, acc) => {
    if (num === 0) return acc;
    const remainder = num % 62;
    const nextNum = Math.floor(num / 62);
    return buildCode(nextNum, BASE62_CHARSET[remainder] + acc);
  };

  return buildCode(id, '');
};

/**
 * Formats response object
 * Pure: (string, string, string) -> object
 */
export const formatUrlResponse = (domain, shortCode, originalUrl) => ({
  shortCode,
  shortUrl: `${domain}/${shortCode}`,
  originalUrl,
});