
"use client"

import Link from "next/link"
import {
    Search,
    Clapperboard,
    Film,
    Tv,
    Bookmark,
    Home,
    Menu,
    UserRound,
    Settings,
    LogOut,
    UserCircle,
    Handshake,
    UserStar
} from "lucide-react"

import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
} from "@/components/ui/navigation-menu"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Button } from "@/components/ui/button"

const navItems = [
    { title: "Home", href: "/home", icon: Home },
    { title: "Movies", href: "/home/movies", icon: Film },
    { title: "TV Shows", href: "/home/tv-shows", icon: Tv },
    { title: "Watchlist", href: "/home/watch-list", icon: Bookmark },
]

interface TopNavBarProps {
    isAuthenticated?: boolean
    user?: {
        name: string
        email?: string
    }
    onSignOut?: () => void
}

export function TopNavBar({
    isAuthenticated = false,
    user,
    onSignOut,
}: TopNavBarProps) {

    const accessToken = localStorage.getItem("accessToken")
    isAuthenticated = accessToken ? true : false;
    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/90 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <Clapperboard className="h-7 w-7 text-red-500" />
                    <span className="text-xl font-bold tracking-tight text-white">
                        Movie<span className="text-red-500">Buff</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <NavigationMenu className="hidden md:flex">
                    <NavigationMenuList className="gap-1">
                        {navItems.map((item) => (
                            <NavigationMenuItem key={item.href}>
                                <NavigationMenuLink
                                    render={
                                        <Link
                                            href={item.href}
                                            className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
                                        >
                                            <item.icon className="h-4 w-4" />
                                            {item.title}
                                        </Link>
                                    }
                                />
                            </NavigationMenuItem>
                        ))}
                    </NavigationMenuList>
                </NavigationMenu>

                {/* Right Actions */}
                <div className="flex items-center gap-2">

                    {/* Search */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-zinc-400 hover:bg-white/10 hover:text-white"
                        aria-label="Search movies"
                        asChild
                    >
                        <Link href="/search">
                            <Search className="h-5 w-5" />
                        </Link>
                    </Button>

                    {/* Authentication Actions */}
                    {isAuthenticated ? (
                        <DropdownMenuGroup>
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="rounded-full text-zinc-300 hover:bg-white/10 hover:text-white"
                                            aria-label="Open user menu"
                                        >
                                            <UserRound className="h-5 w-5" />
                                        </Button>
                                    }
                                />

                                <DropdownMenuContent
                                    align="end"
                                    className="w-56 border-white/10 bg-zinc-950 text-white"
                                >
                                    <DropdownMenuLabel>
                                        <div className="flex flex-col gap-1">
                                            <span className="font-semibold">
                                                {user?.name || "MovieBuff User"}
                                            </span>
                                            {user?.email && (
                                                <span className="text-xs font-normal text-zinc-400">
                                                    {user.email}
                                                </span>
                                            )}
                                        </div>
                                    </DropdownMenuLabel>

                                    <DropdownMenuSeparator className="bg-white/10" />

                                    <DropdownMenuItem
                                        render={<Link href="/profile" />}
                                        className="cursor-pointer focus:bg-white/10 focus:text-white"
                                    >
                                        <UserCircle className="mr-2 h-4 w-4" />
                                        My Profile
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        render={<Link href="/watchlist" />}
                                        className="cursor-pointer focus:bg-white/10 focus:text-white"
                                    >
                                        <Bookmark className="mr-2 h-4 w-4" />
                                        My Watchlist
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        render={<Link href="/settings" />}
                                        className="cursor-pointer focus:bg-white/10 focus:text-white"
                                    >
                                        <Settings className="mr-2 h-4 w-4" />
                                        Settings
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator className="bg-white/10" />

                                    <DropdownMenuItem
                                        render={<Link href="/contribution" />}
                                        className="cursor-pointer focus:bg-white/10 focus:text-white"
                                    >
                                        <Handshake className="mr-2 h-4 w-4" />
                                        Contribution
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        render={<Link href="/admin" />}
                                        className="cursor-pointer focus:bg-white/10 focus:text-white"
                                    >
                                        <UserStar className="mr-2 h-4 w-4" />
                                        Admin
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator className="bg-white/10" />

                                    <DropdownMenuItem
                                        onClick={onSignOut}
                                        className="cursor-pointer text-red-500 focus:bg-red-500/10 focus:text-red-500"
                                    >
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Sign Out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </DropdownMenuGroup>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                className="text-zinc-300 hover:bg-white/10 hover:text-white"
                                asChild
                            >
                                <Link href="/sign-in">
                                    Sign In
                                </Link>
                            </Button>

                            <Button
                                className="bg-red-600 text-white hover:bg-red-700"
                                asChild
                            >
                                <Link href="/sign-up">
                                    Sign Up
                                </Link>
                            </Button>
                        </div>
                    )}

                    {/* Mobile Menu Icon */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden text-zinc-400 hover:bg-white/10 hover:text-white"
                        aria-label="Open menu"
                    >
                        <Menu className="h-5 w-5" />
                    </Button>
                </div>
            </div>
        </header>
    )
}
