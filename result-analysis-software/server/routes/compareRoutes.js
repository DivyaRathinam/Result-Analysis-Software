import express from 'express';
import { compareDatasets } from '../controllers/compareController.js';
import protect from '../middleware/auth.js';
const router = express.Router();
router.post('/', protect, compareDatasets);
export default router;
