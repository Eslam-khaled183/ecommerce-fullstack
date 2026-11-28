'use client'
import { useRouter } from 'next/navigation'
import z from 'zod'
import { useAuth } from '../../../context/AuthContext'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '../../../lib/axios';
import { AxiosError } from 'axios'
import Link from 'next/link'

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long")
})

type loginFormInput = z.infer<typeof loginSchema>
export default function LoginPage() {
  const router = useRouter()
  const {login} = useAuth()
  const [error, setError] = useState<string | null>(null);

  // Initialize the form with react-hook-form and zod validation
  const {
    register,// This function will be used to register input fields
    handleSubmit,// This function will handle form submission
    formState: { errors , isSubmitting }// This object contains the form's validation errors and submission state
  } = useForm<loginFormInput>({
    resolver: zodResolver(loginSchema)// This connects the zod schema to react-hook-form for validation
  })

  const onSubmit = async (data: loginFormInput) => {
    try{
      setError(null); // Clear any previous errors
      const res = await api.post('/auth/login', data)
      const {token, user} = res.data.data
      login(token, user)
      router.push('/products')
    }catch(err){
      if (err instanceof AxiosError) {
        setError(err.response?.data.message || "An error occurred during login.");
      }else{
        setError("An unexpected error occurred.");
      }
    }
  }
  return (
    <div className="flex min-h-calc[100vh-4rem] items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">Login</h1>
        <p className="text-sm text-gray-500 text-center mb-6">Welcome, please enter your email and password.</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">E-mail</label>
            <input
              type="email"
              {...register('email')}
              placeholder="Enter your email"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            {errors.email &&<p className="mt-1 text-xs text-red-500">{errors.email?.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
            <input
              type="password"
              {...register('password')}
              placeholder="**********"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            {errors.password &&<p className="mt-1 text-xs text-red-500">{errors.password?.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-500 text-white py-2.5 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?
          <Link href="/register" className="text-blue-600 font-medium hover:underline">
            create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
