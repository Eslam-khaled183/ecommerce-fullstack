import { Router } from "express";
import { login, register, getMe, updateProfile, getAllUsersByAdmin, deleteUserByAdmin } from "../controllers/auth.controller.js";
import {authenticate} from '../middlewares/auth.middleware.js'

const router = Router();

router.post('/register', register);
router.post('/login', login);
//midderware
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.get('/users',authenticate,getAllUsersByAdmin);
router.delete('/users/:id',authenticate,deleteUserByAdmin);

export default router;

