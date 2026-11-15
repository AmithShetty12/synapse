import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  lookup,
  lookupSchema,
  listPapers,
  savePaper,
  savePaperSchema,
  getPaperDetail,
  updateUserPaper,
  updateUserPaperSchema,
  deleteUserPaper,
} from '../controllers/papersController.js';
import { uploadPdfForPaper, deletePdfForPaper } from '../controllers/pdfController.js';
import { expandPaper } from '../controllers/graphController.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are supported.'));
    }
    cb(null, true);
  },
});

router.use(requireAuth);

router.get('/', listPapers);
router.post('/lookup', validateBody(lookupSchema), lookup);
router.post('/', validateBody(savePaperSchema), savePaper);
router.get('/:id', getPaperDetail);
router.put('/:id', validateBody(updateUserPaperSchema), updateUserPaper);
router.delete('/:id', deleteUserPaper);
router.get('/:id/expand', expandPaper);
router.post('/:id/pdf', upload.single('pdf'), uploadPdfForPaper);
router.delete('/:id/pdf', deletePdfForPaper);

export default router;
