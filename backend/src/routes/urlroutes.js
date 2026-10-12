import { Router } from 'express';
import { shortenUrl, redirectUrl } from '../controllers/urlcontroller.js';
import { getAnalytics } from '../controllers/urlcontroller.js';

const router = Router();

router.post('/shorten', shortenUrl);
router.get('/:code', redirectUrl);
router.get('/urls/:code/analytics', getAnalytics);

export default router;