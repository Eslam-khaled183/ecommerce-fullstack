import { Router } from "express";
import { createProduct, deleteProduct, getAllProducts, getProductById, updateProduct } from "../controllers/product.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/admin.middleware.js";
import {upload} from '../middlewares/upload.js'


const router  = Router();

//public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

//protected Admin routes
router.post('/', authenticate, requireAdmin,upload.array('images',5), createProduct);
router.put('/:id', authenticate, requireAdmin, upload.array('images', 5), updateProduct);
router.delete('/:id', authenticate, requireAdmin, deleteProduct);

export default router
