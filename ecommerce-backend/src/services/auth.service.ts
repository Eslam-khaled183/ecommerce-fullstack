import { z } from "zod";
import { loginSchema, registerSchema } from "../validations/auth.validation.js";
import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;

//this finction used to make register logic
export const registerUser = async (data: RegisterInput) => {
  //1.check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (existingUser) {
    throw new Error("User already exists");
  }

  //2.bcrypt the password
  const hashedPassword = await bcrypt.hash(data.password, 10);

  //3.create the user
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isVerified: true,
    },
  });

  //4.create user token
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET!,
    {
      expiresIn: "7d",
    },
  );
  return {
    user,
    token,
  };
};

//login logic
export const loginUser = async (data: LoginInput) => {
  //1.check if user exists
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (!user) {
    throw new Error("User not found");
  }
  //2. check if password is correct
  const isPasswordValid = await bcrypt.compare(data.password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid Email or Password");
  }

  //3.create user token
  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET!,
    {
      expiresIn: "7d",
    },
  );
  const {password ,...userWithoutPassword} = user;
  return {
    user: userWithoutPassword,
    token,
  };
};
