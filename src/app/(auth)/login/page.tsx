import { Metadata } from "next";
import LoginForm from "./LoginForm";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Login In"
}

export default function Page() {
    return (
        <main className="flex h-screen items-center justify-center p-5">
            <div className="flex h-full max-h-[40rem] w-full max-w-[35rem] rounded-2xl overflow-hidden bg-card shadow-2xl">
                <div className="w-full space-y-10 overflow-y-auto p-10">
                    <div className="space-y-1 text-center">
                        <h1 className="text-3xl font-bold">Login to your Account</h1>
                        <p className="text-muted-foreground">
                            Connect to developers all around the world
                        </p>
                    </div>
                    <div className="space-y-5">
                        <LoginForm />
                        <Link href="/sign-up" className="block text-center hover:underline" >
                            Don't have an account? Sign up
                        </Link>
                    </div>
                </div>             
            </div>
        </main>
    )
}