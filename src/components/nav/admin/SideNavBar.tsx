
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Clapperboard,
    Tv,
    Tags,
    Users,
    MessageSquare,
    Star,
    Settings,
    ShieldCheck,
    LogOut,
    Film,
    FileDatabase
} from "lucide-react";

const menuGroups = [
    {
        title: "MAIN MENU",
        items: [
            { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
            { label: "Master Data", href: "/admin/master-data", icon: FileDatabase },
            { label: "People", href: "/admin/people", icon: Users },
            { label: "Movies", href: "/admin/movies", icon: Clapperboard },
            { label: "TV Shows", href: "/admin/tv-shows", icon: Tv },
        ],
    },
    {
        title: "USER MANAGEMENT",
        items: [
            { label: "Users", href: "/admin/users", icon: Users },
            { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
            { label: "Ratings", href: "/admin/ratings", icon: Star },
        ],
    },
    {
        title: "SYSTEM",
        items: [
            { label: "Settings", href: "/admin/settings", icon: Settings },
            {
                label: "Roles & Permissions",
                href: "/admin/permissions",
                icon: ShieldCheck,
            },
        ],
    },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    const router = useRouter()

    const handleClick = () => {
        router.push(`/home`)
        router.refresh();
    }

    return (
        <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-[#09090b] text-white">
            {/* Logo */}
            <div className="flex h-16 items-center gap-2 border-b border-white/10 px-6">
                <Film className="h-7 w-7 text-red-500" />
                <span className="text-lg font-bold tracking-wide">
                    MOVIE<span className="text-red-500">BUFF</span>
                </span>
                <span className="ml-auto rounded bg-red-500/10 px-2 py-1 text-[10px] font-semibold text-red-400">
                    ADMIN
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
                {menuGroups.map((group) => (
                    <div key={group.title}>
                        <p className="mb-3 px-3 text-[11px] font-semibold tracking-widest text-zinc-500">
                            {group.title}
                        </p>

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;

                                const isActive =
                                    item.href === "/admin"
                                        ? pathname === "/admin"
                                        : pathname === item.href ||
                                        pathname.startsWith(`${item.href}/`);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${isActive
                                            ? "bg-red-500/10 font-medium text-red-400"
                                            : "text-zinc-400 hover:bg-white/5 hover:text-white"
                                            }`}
                                    >
                                        <Icon
                                            size={19}
                                            className={
                                                isActive
                                                    ? "text-red-500"
                                                    : "text-zinc-500 group-hover:text-white"
                                            }
                                        />
                                        {item.label}
                                        {isActive && (
                                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-red-500" />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Admin Profile */}
            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800">
                        <Users size={20} className="text-zinc-300" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                            Admin User
                        </p>
                        <p className="text-xs text-zinc-500">Administrator</p>
                    </div>

                    <button
                        type="button"
                        title="Back to Home"
                        className="text-zinc-500 transition hover:text-red-400"
                        onClick={() => handleClick()}
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
