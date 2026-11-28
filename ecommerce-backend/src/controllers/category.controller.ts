import { Request, Response } from "express";
import prisma from "../config/prisma.js";

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== "string") {
      return res
        .status(400)
        .json({ message: "Category name must be a valid string" });
    }

    // دلوقتي آمن تماماً نعمل toLowerCase
    const slug = name.toLowerCase().trim().replace(/\s+/g, "-");

    const existingCategory = await prisma.category.findUnique({
      where: {
        name,
      },
    });
    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" });
    }
    const category = await prisma.category.create({
      data: {
        name,
        slug,
      },
    });
    return res
      .status(200)
      .json({ message: "Category Created!", data: category });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const getAllCategory = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });
    return res
      .status(200)
      .json({ message: "Categories Fetched!", data: categories });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name || typeof name !== "string") {
      return res
        .status(400)
        .json({ message: "Category name must be a valid string" });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id: id as string },
    });
    if (!existingCategory) {
      return res.status(404).json({ message: "Category not found" });
    }
    const slug = name.toLowerCase().trim().replace(/\s+/g, "-");

    const updatedCategory = await prisma.category.update({
      where: { id: id as string },
      data: {
        name,
        slug,
      },
    });
    return res
      .status(200)
      .json({ message: "Category Updated!", data: updatedCategory });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existingCategory = await prisma.category.findUnique({
      where: { id: id as string },
    });
    if (!existingCategory) {
      return res.status(404).json({ message: "Category not found" });
    }

    await prisma.category.delete({
      where: { id: id as string },
    });
    return res.status(200).json({ message: "Category Deleted!" });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};
