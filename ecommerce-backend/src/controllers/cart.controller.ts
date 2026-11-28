import { Request, Response } from "express";
import prisma from "../config/prisma.js";
import {
  addToCartSchema,
  updateCartItemSchema,
} from "../validations/cart.schema.js";
import { AuthRequest } from "../middlewares/auth.middleware.js";

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user?.userId;

    const cartInclude = {
      items: {
        include: {
          product: {
            select: {
              id: true,
              title: true,
              price: true,
              images: true,
              stock: true,
            },
          },
        },
      },
    };

    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: cartInclude,
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: cartInclude,
      });
    }

    return res.status(200).json({ data: cart });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user?.userId;
    const validationResult = addToCartSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ message: validationResult.error.message });
    }

    const { productId, quantity } = validationResult.data;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: productId,
        },
      }
    })

    if(existingCartItem){
      const newQuantity = existingCartItem.quantity + quantity;
      if (product.stock < newQuantity) {
        return res.status(400).json({ message: "Insufficient stock" });
      }
      await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: { quantity: newQuantity },
      })
    }else{
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: productId,
          quantity: quantity,
        },
      });
    }

    return res.status(201).json({ message: "Product added to cart successfully" });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const { itemId } = req.params;
    const userId = req.user?.userId;

    const validationResult = updateCartItemSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ message: validationResult.error.message });
    }

    const { quantity } = validationResult.data;

    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId as string },
      include: { product: true, cart: true },
    });
    if (!cartItem || cartItem.cart.userId !== userId) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    if (cartItem.product.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    await prisma.cartItem.update({
      where: { id: itemId as string },
      data: { quantity },
    });

    return res.status(200).json({ message: "Cart item updated successfully" });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const removeCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const { itemId } = req.params;
    const userId = req.user?.userId;

    const cartItem = await prisma.cartItem.findUnique({
      where: { id: itemId as string },
      include: { cart: true },
    });
    if (!cartItem || cartItem.cart.userId !== userId) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    await prisma.cartItem.delete({
      where: { id: itemId as string },
    });
    return res.status(200).json({ message: "Cart item removed successfully" });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};
