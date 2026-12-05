import { TopNavBar } from "@/components/nav/TopNavBar";

export default function HomeLayout({ children }: LayoutProps<"/">) {
    return (
        <div>
            <TopNavBar />
            <div className="min-h-full flex flex-col bg-background text-foreground">
                {children}
            </div>
        </div>
    );
}
