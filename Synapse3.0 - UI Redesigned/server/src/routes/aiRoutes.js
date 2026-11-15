import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  clusterLabelHandler,
  clusterLabelSchema,
  compare,
  comparePapersSchema,
  explainConnectionHandler,
  explainConnectionSchema,
  summarize,
  suggestTagsHandler,
} from '../controllers/aiController.js';

const router = Router();

router.use(requireAuth);

// Free-tier Gemini quotas are tight — this limiter is a coarse backstop on
// top of the frontend's own disabled-while-loading guard.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Rate limit reached, try again in a minute.' } },
});

router.use(aiLimiter);

router.post('/summarize/:paperId', summarize);
router.post('/explain-connection', validateBody(explainConnectionSchema), explainConnectionHandler);
router.post('/compare', validateBody(comparePapersSchema), compare);
router.post('/cluster-label', validateBody(clusterLabelSchema), clusterLabelHandler);
router.post('/suggest-tags/:paperId', suggestTagsHandler);

export default router;
