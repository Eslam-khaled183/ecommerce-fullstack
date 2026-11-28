'use client';
import { useRouter } from "next/navigation"
import z from "zod"
import { useAuth } from "../../../context/AuthContext"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from '@hookform/resolvers/zod'
import { AxiosError } from "axios";
import api from '../../../lib/axios';

const registerSchema = z.object({
    name : z.string().min(2, "Name must be at least 2 characters long"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long")
  })

  type registerFormInput = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const {login} = useAuth()
  const [error, setError] = useState<string | null>(null);

  const{
    register,
    handleSubmit,
    formState: { errors , isSubmitting }
  } = useForm<registerFormInput>({
    resolver: zodResolver(registerSchema)
  })

  const onSubmit = async (data: registerFormInput) => {
    try{
      setError(null); // Clear any previous errors
      const res = await api.post('/auth/register', data)
      if(res.data.token && res.data.user){
        login(res.data.token, res.data.user)
        router.push('/products')
      }
      else{
        router.push('/auth/login')
      }
    }catch(err){
      if (err instanceof AxiosError) {
        setError(err.response?.data.message || "An error occurred during registration.");
      }else{
        setError("An unexpected error occurred.");
      }
    }
  }
  
  return (
    <div className="flex min-h-calc[100vh-4rem] items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-200 p-8">
        <h1 className="text-2xl font-bold text-gray-900 text-center mb-4">Create an account</h1>
        <p className="text-sm text-gray-500 text-center mb-4">New Account</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              {...register('name')}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="Enter your name"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="example@mail.com"
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="••••••••"
            />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-500 text-white py-2.5 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {isSubmitting ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?
          <a href="/auth/login" className="text-blue-600 font-medium hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  )
}
    
