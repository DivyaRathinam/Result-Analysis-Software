import express from 'express';
import { queryData } from '../controllers/queryController.js';
import protect from '../middleware/auth.js';
const router = express.Router();
router.post('/:fileId', protect, queryData);
export default router;
