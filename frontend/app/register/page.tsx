'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Brain, Loader2 } from "lucide-react"

export default function Register() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("http://localhost:8000/auth/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ name, email, password })
      })

      const data = await res.json()

      if (!res.ok || data.error || data.detail) {
        toast.error("Registration failed. Email might already exist.")
        setIsLoading(false)
        return
      }

      toast.success("Account created 🎉 Please log in.")
      router.push("/login")
    } catch (err) {
      toast.error("Server connection failed.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F5F1EB] to-[#E7E1D8] p-4 font-sans">
      <div className="bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full max-w-md border border-gray-100 transition-all">

        <div className="flex flex-col items-center mb-8">
          
          <h2 className="text-3xl font-bold text-gray-900">Create an account</h2>
          <p className="text-gray-500 mt-2">Start learning today</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Full Name</label>
            <input
              type="text"
              required
              className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A26752] focus:ring-2 focus:ring-[#A26752]/20 transition-all"
              placeholder="Your Name"
              onChange={(e)=>setName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Email</label>
            <input
              type="email"
              required
              className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A26752] focus:ring-2 focus:ring-[#A26752]/20 transition-all"
              placeholder="you@example.com"
              onChange={(e)=>setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A26752] focus:ring-2 focus:ring-[#A26752]/20 transition-all"
              placeholder="your password"
              minLength={6}
              onChange={(e)=>setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#A26752] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#8A5542] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 disabled:hover:transform-none flex justify-center items-center gap-2 mt-4"
          >
            {isLoading ? <Loader2 size={24} className="animate-spin" /> : "Create account"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button 
              onClick={() => router.push('/login')} 
              className="font-bold text-[#A26752] hover:text-[#8A5542] hover:underline transition-all"
            >
              Log in here
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}