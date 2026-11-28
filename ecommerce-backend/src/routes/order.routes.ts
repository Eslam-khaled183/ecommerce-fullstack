import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  createStripeCheckoutSession,
  verifyStripePaymentAndSaveOrder,
} from '../controllers/order.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/admin.middleware.js';

const router = Router();

router.use(authenticate);// Apply authentication middleware to all routes

//user routes
router.post('/checkout', createOrder);
router.get('/my-orders', getMyOrders);

//admin routes
router.get('/', requireAdmin, getAllOrders);
router.patch('/:id/status', requireAdmin, updateOrderStatus);

//payment routes
router.post('/create-checkout-session' , createStripeCheckoutSession);

//verify payment and save order
router.post('/verify-payment', verifyStripePaymentAndSaveOrder);

export default router