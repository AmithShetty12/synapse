import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  changePassword,
  changePasswordSchema,
  deleteAvatar,
  updateProfile,
  updateProfileSchema,
  uploadAvatar,
} from '../controllers/usersController.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are supported.'));
    }
    cb(null, true);
  },
});

router.use(requireAuth);

router.put('/me', validateBody(updateProfileSchema), updateProfile);
router.put('/me/password', validateBody(changePasswordSchema), changePassword);
router.post('/me/avatar', upload.single('avatar'), uploadAvatar);
router.delete('/me/avatar', deleteAvatar);

export default router;
