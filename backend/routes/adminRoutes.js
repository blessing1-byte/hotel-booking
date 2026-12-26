import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import {
  adminListProperties,
  adminGetProperty,
  createProperty,
  updateProperty,
  deleteProperty,
} from '../controllers/propertyController.js';
import {
  adminStats,
  adminEnquiries,
  adminUpdateEnquiry,
  adminInspections,
  adminUpdateInspection,
  adminUsers,
  adminSetRole,
} from '../controllers/userController.js';
import { upload, uploadImages } from '../controllers/uploadController.js';

const router = Router();
router.use(requireAdmin);

router.get('/stats', adminStats);

router.get('/properties', adminListProperties);
router.get('/properties/:id', adminGetProperty);
router.post('/properties', createProperty);
router.put('/properties/:id', updateProperty);
router.delete('/properties/:id', deleteProperty);

router.post('/uploads', upload.array('images', 10), uploadImages);

router.get('/enquiries', adminEnquiries);
router.patch('/enquiries/:id', adminUpdateEnquiry);

router.get('/inspections', adminInspections);
router.patch('/inspections/:id', adminUpdateInspection);

router.get('/users', adminUsers);
router.patch('/users/:id/role', adminSetRole);

export default router;
