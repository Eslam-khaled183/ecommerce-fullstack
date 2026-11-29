import { Request, Response } from "express";
import { loginSchema, registerSchema } from "../validations/auth.validation.js";
import { loginUser, registerUser } from "../services/auth.service.js";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import prisma from "../config/prisma.js";

export const register = async (req: Request, res: Response) => {
  try{
    const validationData = registerSchema.parse(req.body);
    const result = await registerUser(validationData);
    return res.status(201).json({message :"Registration Success!", data: result});
  }
  catch(err: any){
    return res.status(400).json({message: err.message || "Registration Failed!"})
  }
}

export const login = async (req: Request, res: Response) => {
  try{
    const validationData = loginSchema.parse(req.body);
    const result = await loginUser(validationData);
    return res.status(200).json({message :"Login Success!", data: result});
  }
  catch(err: any){
    return res.status(400).json({message: err.message || "Login Failed!"})
  }
}

export const getMe = async (req: AuthRequest, res: Response) => {
  try{
    return res.status(200).json({message :"User Profile Fetched Success!", data: req.user});
  }
  catch(err: any){
    return res.status(400).json({message: err.message || "User Profile Fetched Failed!"})
  }
}

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try{
    const userId = req.user?.userId;
    const {name, email} = req.body;

    const updateUser = await  prisma.user.update({
      where:{id : userId},
      data:{
        ...(name && {name}),
        ...(email && {email})
      },
      select:{
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    })

    return res.status(200).json({message :"User Profile Updated Success!", data: updateUser});
  }
  catch(err: any){
    return res.status(400).json({message: err.message || "User Profile Updated Failed!"})
  }
}