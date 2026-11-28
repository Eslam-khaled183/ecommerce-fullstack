import { Request, Response } from "express";
import prisma from "../config/prisma.js";
import Stripe from "stripe";
import {
  checkoutSchema,
  updateOrderStatusSchema,
} from "../validations/order.schema.js";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import { ca } from "zod/locales";

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const userId = req.user?.userId;

    // استقبال الـ items والـ address والـ phone من الـ req.body مباشرة
    const { items, address, phone, totalAmount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // إنشاء الطلب وعناصر الطلب في Transaction واحدة
    const order = await prisma.$transaction(async (tx) => {
      // 1. إنشاء الأوردر
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          address,
          phone,
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: { items: true },
      });

      // 2. تحديث المخزن لكل منتج وحذف عناصر السلة
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      // 3. مسح السلة من قاعدة البيانات لو كنت بتستخدمها
      await tx.cartItem
        .deleteMany({
          where: { cart: { userId } },
        })
        .catch(() => {}); // نتجاهل الخطأ لو مش مستخدمها في الـ DB

      return newOrder;
    });

    return res
      .status(200)
      .json({ message: "Order created successfully", data: order });
  } catch (error: any) {
    console.error("Checkout Error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Internal server error" });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true, images: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res
      .status(200)
      .json({ message: "Orders fetched successfully", data: orders });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

//get all orders for admin
export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return res
      .status(200)
      .json({ message: "All Orders fetched successfully", data: orders });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validationResult = updateOrderStatusSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ message: validationResult.error.message });
    }
    const { status } = validationResult.data;
    const order = await prisma.order.update({
      where: { id: id as string },
      data: { status },
    });
    return res
      .status(200)
      .json({ message: "Order status updated successfully", data: order });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

//payment intent creation for stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2026-11-18.endive",
});

export const createStripeCheckoutSession = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const { items, address, phone } = req.body;
    const userId = req.user?.userId;

    let totalAmount = 0;
    const lineItems = items.map((item: any) => {
      totalAmount += item.price * item.quantity;
      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: item.title || item.name || "E-Commerce Product",
          },
          unit_amount: Math.round(item.price * 100), // convert to cents
        },
        quantity: item.quantity,
      };
    });

    // Create a new Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      success_url: `${process.env.FRONTEND_URL}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cart`,
      mode: "payment",
      metadata: {
        userId: userId ?? "",
        address: address ?? "",
        phone: phone ?? "",

        cartItems: JSON.stringify(items.map((i: any) => ({
          productId: i.productId || i.id,
          quantity: Number(i.quantity),
          price: Number(i.price),
        }))), // Store cart items as a JSON string
      },
    });

    return res.status(200).json({ status: "success", url: session.url });
  } catch (err: any) {
    console.error("🔥 STRIPE ERROR DETECTED:", err); // 👈 دي هتطبع الخطأ كاملاً في الـ Terminal بتاع الباك إند
    return res.status(500).json({
      message: err.message || "payment intent creation failed",
      details: err.raw?.message || err.toString(),
    });
  }
};

export const verifyStripePaymentAndSaveOrder = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    // 1. فك الـ sessionId صح بالأقواس
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "Session ID is required" });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (!session || session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment not completed" });
    }

    // استخراج البيانات والـ userId من الـ metadata مباشرة لضمان وجودها
    const metadata = session.metadata || {};
    const userId = metadata.userId || req.user?.userId;
    const address = metadata.address || "";
    const phone = metadata.phone || "";
    const cartItems = metadata.cartItems ? JSON.parse(metadata.cartItems) : [];

    if (!userId) {
      return res.status(400).json({ message: "User ID is missing" });
    }

    

    // حفظ الأوردر، تنقيص الاستوك، ومسح السلة في Transaction واحدة
    const order = await prisma.$transaction(async (tx) => {
      const totalAmount = session.amount_total ? session.amount_total / 100 : 0;

      const newOrder = await tx.order.create({
        data: {
          userId: userId,
          totalAmount: totalAmount,
          address: address,
          phone: phone,
          items: {
            create: cartItems.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: { items: true },
      });

      // تنقيص الاستوك لكل منتج
    await Promise.all(
        cartItems.map((item: any) =>
          tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: item.quantity },
            },
          })
        )
      );

      // مسح السلة من قاعدة البيانات
      try{
        const cart = await tx.cart.findUnique({where:{userId}});
        if(cart){
          await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        }
      }catch(err){
        console.log("cart clear error",err);
      }

      return newOrder;
    });

    // 2. إرسال رد النجاح للفرونت إند عشان يمسح السلة من الشاشة
    return res.status(200).json({
      status: "success",
      message: "Order saved, stock updated, and cart cleared",
      data: order,
    });
  } catch (err: any) {
    console.error("🔥 STRIPE VERIFY ERROR:", err);
    return res.status(500).json({
      message: err.message || "Failed to verify payment and save order",
      details: err.raw?.message || err.toString(),
    });
  }
};
