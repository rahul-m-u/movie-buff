import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/toast"

import "./globals.css";


const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "MovieBuff | Discover World Movies",
    description: "Discover, explore and track your favorite movies.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
        >
            {/* <TopNavBar /> */}
            <body className="min-h-full flex flex-col bg-background text-foreground">
                <main>{children}</main>
                <Toaster />
            </body>
        </html>
    );
}
