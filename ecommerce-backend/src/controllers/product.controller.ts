import { Request, Response } from 'express';
import { createProductSchema, updateProductSchema } from '../validations/product.schema.js';
import prisma from '../config/prisma.js';

// دالة مساعدة لدمج الدومين مع مسارات الصور مع ضمان استخدام https
const formatImages = (req: Request, images: string[]) => {
  // لو السيرفر شغال محلي خليه http، لو شغال برودكشن (عبر بروسي أو ريلواي) خليه https
  const isLocal = req.get('host')?.includes('localhost');
  const protocol = isLocal ? 'http' : 'https';
  
  const baseUrl = `${protocol}://${req.get('host')}`;
  
  return images.map(img => {
    if (img.startsWith('http')) {
      return img.replace('http://', 'https://');
    }
    return `${baseUrl}${img}`;
  });
};

// admin only
export const createProduct = async (req: Request, res: Response) => {
  try {
    const validationResult = createProductSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ message: validationResult.error.message });
    }

    const files = req.files as Express.Multer.File[];
    const imagePaths = files ? files.map(file => `/uploads/${file.filename}`) : [];
    const { title, description, price, stock, categoryId } = validationResult.data;

    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const product = await prisma.product.create({
      data: {
        title,
        description,
        price,
        stock,
        images: imagePaths,
        category: {
          connect: { id: categoryId },
        },
      },
    });

    
    const productWithFullImages = {
      ...product,
      images: formatImages(req, product.images),
    };

    return res.status(201).json({ message: 'Product created successfully', data: productWithFullImages });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validationResult = updateProductSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({ message: validationResult.error.message });
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: id as string },
    });

    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { title, description, price, stock, categoryId } = validationResult.data;

    if (categoryId) {
      const existingCategory = await prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (!existingCategory) {
        return res.status(404).json({ message: 'Target category not found' });
      }
    }

    const files = req.files as Express.Multer.File[];
    let imagePaths = existingProduct.images;
    
    if (files && files.length > 0) {
      imagePaths = files.map(file => `/uploads/${file.filename}`);
    }

    const updatedProduct = await prisma.product.update({
      where: { id: id as string },
      data: {
        title,
        description,
        price,
        stock,
        images: imagePaths,
        ...(categoryId && {
          category: {
            connect: { id: categoryId },
          },
        }),
      },
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    const productWithFullImages = {
      ...updatedProduct,
      images: formatImages(req, updatedProduct.images),
    };

    return res.status(200).json({
      message: 'Product updated successfully',
      data: productWithFullImages,
    });

  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existingProduct = await prisma.product.findUnique({ where: { id: id as string } });
    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await prisma.product.delete({ where: { id: id as string } });

    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
};

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const categoryId = req.query.categoryId as string;
    const search = req.query.search as string;

    const skip = (page - 1) * limit;

    const whereClause: any = {};
    if (categoryId) {
      whereClause.categoryId = categoryId;
    }
    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [products, totalProducts] = await Promise.all([
      prisma.product.findMany({
        skip,
        take: limit,
        where: whereClause,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({
        where: whereClause,
      }),
    ]);

    
    const formattedProducts = products.map(product => ({
      ...product,
      images: formatImages(req, product.images),
    }));

    return res.status(200).json({
      message: 'Products fetched successfully',
      meta: {
        totalProducts,
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        limit,
      },
      data: formattedProducts,
    });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: id as string },
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const productWithFullImages = {
      ...product,
      images: formatImages(req, product.images),
    };

    return res.status(200).json({
      message: 'Product fetched successfully',
      data: productWithFullImages,
    });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
};