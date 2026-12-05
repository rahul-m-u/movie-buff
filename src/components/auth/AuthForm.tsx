
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Film, Mail, Lock, User } from "lucide-react";
import { useRouter } from "next/navigation";
import AxiosInstance from "@/lib/axios";
import { errorFormatter } from "@/lib/utils";


type AuthFormProps = {
    mode: "signin" | "signup";
};

type Token = {
    access_token: string;
    token_type: string;
}

export default function AuthForm({ mode }: AuthFormProps) {
    const isSignUp = mode === "signup";

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirm_password: "",
    });

    const [error, setError] = useState("");

    const [signInLoading, setSignInLoading] = useState(false)
    const [signUpLoading, setSignUpLoading] = useState(false)

    const router = useRouter()

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (isSignUp && formData.password !== formData.confirm_password) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        // TODO: Connect your FastAPI authentication API here.
        console.log("Auth data:", formData);

        if (isSignUp) {
            signUp();
        } else {
            signIn();
        }
    };

    const signUp = async () => {
        try {

            setSignUpLoading(true)

            console.log("Reached Here")

            const response = await AxiosInstance.post(
                "/user/signUp",
                formData
            )

            console.log("response : ", response.data)

            if (response.status === 201) {
                router.push("/sign-in")
                router.refresh();
            } else if (response.status === 422) {
                const errorMessage = errorFormatter(response.data)
                setError(errorMessage)
                return
            } else {
                setError("Something went wrong, Please try again later..!")
            }

        } catch (e) {
            setError("Something went wrong, Please try again later..!")
        } finally {
            setSignUpLoading(false)
        }
    }

    const signIn = async () => {
        try {

            setSignInLoading(true)

            const response = await AxiosInstance.post(
                "/user/token",
                formData
            )

            if (response.status === 200) {
                const token: Token = response.data

                localStorage.setItem("accessToken", token.access_token)
                router.push("/")
            } else {
                const errorMessage = errorFormatter(response.data)
                setError(errorMessage)
                return
            }

        } catch (e) {
            setError("Something went wrong, Please try again later..!")
        } finally {
            setSignInLoading(false);
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080808] px-4 py-10 text-white">

            {/* Background decoration */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(229,9,20,0.16),transparent_45%)]" />
            <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-red-600/10 blur-[120px]" />

            <div className="relative z-10 w-full max-w-md">

                {/* Logo */}
                <Link href="/" className="mb-8 flex items-center justify-center gap-2">
                    <Film className="h-8 w-8 text-red-600" />
                    <span className="text-3xl font-bold tracking-tight">
                        Movie<span className="text-red-600">Buff</span>
                    </span>
                </Link>

                {/* Form Card */}
                <div className="rounded-2xl border border-white/10 bg-[#141414]/90 p-7 shadow-2xl backdrop-blur-xl sm:p-9">

                    <div className="mb-7">
                        <h1 className="text-3xl font-bold">
                            {isSignUp ? "Create your account" : "Welcome back"}
                        </h1>

                        <p className="mt-2 text-sm text-gray-400">
                            {isSignUp
                                ? "Join MovieBuff and discover your next favorite movie."
                                : "Sign in to continue your cinematic journey."}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Full Name */}
                        {isSignUp && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        required
                                        disabled={signInLoading || signUpLoading}
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, name: e.target.value })
                                        }
                                        className="h-12 w-full rounded-lg border border-white/10 bg-[#202020] pl-11 pr-4 text-sm outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="email"
                                    placeholder="you@example.com"
                                    required
                                    disabled={signInLoading || signUpLoading}
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="h-12 w-full rounded-lg border border-white/10 bg-[#202020] pl-11 pr-4 text-sm outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    required
                                    disabled={signInLoading || signUpLoading}
                                    minLength={8}
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                    className="h-12 w-full rounded-lg border border-white/10 bg-[#202020] pl-11 pr-12 text-sm outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        {isSignUp && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm your password"
                                        required
                                        value={formData.confirm_password}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                confirm_password: e.target.value,
                                            })
                                        }
                                        className="h-12 w-full rounded-lg border border-white/10 bg-[#202020] pl-11 pr-12 text-sm outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                        aria-label="Toggle confirm password visibility"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Remember me / Forgot password */}
                        {!isSignUp && (
                            <div className="flex items-center justify-between text-sm">
                                <label className="flex cursor-pointer items-center gap-2 text-gray-400">
                                    <input
                                        type="checkbox"
                                        className="accent-red-600"
                                    />
                                    Remember me
                                </label>

                                <Link
                                    href="/forgot-password"
                                    className="text-red-500 hover:text-red-400"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <p className="text-sm text-red-500">{error}</p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={signInLoading || signUpLoading}
                            className="h-12 w-full rounded-lg bg-red-600 font-semibold transition hover:bg-red-700 active:scale-[0.98]"
                        >
                            {isSignUp ? "Create Account" : "Sign In"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center gap-4">
                        <div className="h-px flex-1 bg-white/10" />
                        <span className="text-xs text-gray-500">OR CONTINUE WITH</span>
                        <div className="h-px flex-1 bg-white/10" />
                    </div>

                    {/* Google */}
                    <button
                        type="button"
                        className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-white/10 bg-[#202020] text-sm font-medium transition hover:bg-[#292929]"
                    >
                        <span className="font-bold text-lg">G</span>
                        Continue with Google
                    </button>

                    {/* Switch auth */}
                    <p className="mt-7 text-center text-sm text-gray-400">
                        {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
                        <Link
                            href={isSignUp ? "/sign-in" : "/sign-up"}
                            className="font-semibold text-red-500 hover:text-red-400"
                        >
                            {isSignUp ? "Sign In" : "Sign Up"}
                        </Link>
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-gray-600">
                    © 2026 MovieBuff. All rights reserved.
                </p>
            </div>
        </main>
    );
}
