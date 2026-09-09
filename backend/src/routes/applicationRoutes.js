import { Router } from 'express';
import {
  generateApplicationHandler,
  matchScoreHandler,
} from '../controllers/applicationController.js';

const router = Router();

router.post('/generate-application', generateApplicationHandler);
router.get('/match-score', matchScoreHandler);

export default router;
