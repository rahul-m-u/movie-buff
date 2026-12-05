
import AdminSidebar from "@/components/nav/admin/SideNavBar";

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="flex min-h-screen bg-[#09090b] text-white">
            <AdminSidebar />

            <main className="min-w-0 flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
