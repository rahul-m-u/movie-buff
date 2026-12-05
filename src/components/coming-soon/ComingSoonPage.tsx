"use client"

import Link from "next/link";
import { Tv, ArrowLeft, Sparkles, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";


export default function ComingSoonPage() {
    return (
        <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background px-6">

            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/10 blur-[120px]" />
            </div>

            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">

                {/* Icon */}
                <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border border-red-500/20 bg-red-500/10">
                    <Tv className="h-12 w-12 text-red-500" />
                </div>

                {/* Badge */}
                <div className="mb-6 flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    Something exciting is coming
                </div>

                {/* Heading */}
                <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-7xl">
                    Coming
                    <span className="text-red-500"> Soon.</span>
                </h1>

                <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
                    Your next binge-worthy obsession is on its way.
                    We're working on bringing TV shows, series discoveries
                    and more exciting features to MovieBuff.
                </p>

                {/* Decorative line */}
                <div className="my-8 h-1 w-20 rounded-full bg-red-500" />

                {/* Actions */}
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Button asChild className="bg-red-600 text-white hover:bg-red-700">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>

                    <Button
                        variant="outline"
                        disabled
                        className="border-border"
                    >
                        <Bell className="mr-2 h-4 w-4" />
                        Stay Tuned
                    </Button>
                </div>

                <p className="mt-12 text-xs tracking-widest text-muted-foreground">
                    MORE ENTERTAINMENT. MORE DISCOVERIES.
                </p>
            </div>
        </main>
    )
}
