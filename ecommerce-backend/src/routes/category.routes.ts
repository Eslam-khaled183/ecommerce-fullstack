import { Router } from "express";
import {createCategory, deleteCategory, getAllCategory, updateCategory} from '../controllers/category.controller.js'
import {authenticate} from '../middlewares/auth.middleware.js'
import {requireAdmin} from '../middlewares/admin.middleware.js'

const router  = Router();

router.get('/', getAllCategory);
router.post('/', authenticate, requireAdmin, createCategory);
router.put('/:id', authenticate, requireAdmin, updateCategory);
router.delete('/:id', authenticate, requireAdmin,deleteCategory);

export default router

