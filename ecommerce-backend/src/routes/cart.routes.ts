import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { addToCart, getCart, removeCartItem, updateCartItem } from "../controllers/cart.controller.js";


const router = Router();

router.use(authenticate); // Apply the auth middleware to all routes in this router

router.get("/", getCart);
router.post("/items", addToCart);
router.put("/items/:itemId", updateCartItem);
router.delete("/items/:itemId", removeCartItem);

export default router;