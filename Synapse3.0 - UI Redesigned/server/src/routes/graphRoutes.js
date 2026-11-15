import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getCollectionGraph, getGraph } from '../controllers/graphController.js';

const router = Router();

router.use(requireAuth);

router.get('/collection/:collectionId', getCollectionGraph);
router.get('/:paperId', getGraph);

export default router;
