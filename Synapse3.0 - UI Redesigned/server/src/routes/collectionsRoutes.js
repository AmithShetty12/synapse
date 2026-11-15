import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  addPaperSchema,
  addPaperToCollection,
  collectionSchema,
  createCollection,
  deleteCollection,
  getCollection,
  listCollections,
  removePaperFromCollection,
  updateCollection,
} from '../controllers/collectionsController.js';

const router = Router();

router.use(requireAuth);

router.get('/', listCollections);
router.post('/', validateBody(collectionSchema), createCollection);
router.get('/:id', getCollection);
router.put('/:id', validateBody(collectionSchema.partial()), updateCollection);
router.delete('/:id', deleteCollection);
router.post('/:id/papers', validateBody(addPaperSchema), addPaperToCollection);
router.delete('/:id/papers/:paperId', removePaperFromCollection);

export default router;
