import { Router } from 'express';
import {
  listProperties,
  mapProperties,
  getProperty,
  locationStats,
} from '../controllers/propertyController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import {
  me,
  updateMe,
  listFavourites,
  addFavourite,
  removeFavourite,
  createEnquiry,
  createInspection,
  myInspections,
  cancelInspection,
} from '../controllers/userController.js';

const router = Router();

router.get('/properties', listProperties);
router.get('/properties/map', mapProperties);
router.get('/properties/stats/locations', locationStats);
router.get('/properties/:slug', getProperty);

router.get('/me', requireAuth, me);
router.patch('/me', requireAuth, updateMe);

router.get('/favourites', requireAuth, listFavourites);
router.post('/favourites/:propertyId', requireAuth, addFavourite);
router.delete('/favourites/:propertyId', requireAuth, removeFavourite);

router.post('/enquiries', optionalAuth, createEnquiry);

router.post('/inspections', requireAuth, createInspection);
router.get('/inspections/mine', requireAuth, myInspections);
router.patch('/inspections/:id/cancel', requireAuth, cancelInspection);

export default router;
