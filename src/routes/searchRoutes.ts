import express from 'express';
import { getSearchData } from '../controllers/searchController';

const router = express.Router();

/**
 * @swagger
 * /api/search/data:
 *   get:
 *     summary: Get preloaded search data (public communities and recent posts)
 *     tags: [Search]
 *     security: []
 *     responses:
 *       200:
 *         description: Search data
 */
router.get('/data', getSearchData);

export default router;
