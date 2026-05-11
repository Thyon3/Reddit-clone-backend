import express from 'express';
import { getSearchData } from '../controllers/searchController';

const router = express.Router();

router.get('/data', getSearchData);

export default router;
