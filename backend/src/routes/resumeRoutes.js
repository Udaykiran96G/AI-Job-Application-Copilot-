import { Router } from 'express';
import upload from '../middleware/upload.js';
import { uploadResume } from '../controllers/resumeController.js';

const router = Router();

router.post('/upload-resume', upload.single('resume'), uploadResume);

export default router;
