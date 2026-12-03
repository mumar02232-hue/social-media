import { Metadata } from "next"
import Link from "next/link"
import SignUpForm from "./SignUpForm"

export const metadata: Metadata = {
  title: "Sign Up"
}

const page = () => {
  return (
    <main className="flex h-screen items-center justify-center p-5">
      <div className="flex h-full max-h-[40rem] w-full max-w-[35rem] rounded-2xl overflow-hidden bg-card shadow-2xl">
        <div className="w-full space-y-10 overflow-y-auto p-10">
          <div className="space-y-1 text-center">
            <h1 className="text-3xl font-bold">Sign Up with your Account</h1>
            <p className="text-muted-foreground">
              Join Now! To get connected with Developers all around the world
            </p>
          </div>
          <div className="space-y-5">
            <SignUpForm />
            <Link href="/login" className="block text-center hover:underline" >
              Already have an account? Log In
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default page
