import { requireUser } from "@/src/lib/auth";
import SideBar from "@/src/components/Admin/SideBar";
import QueryProvider from "@/src/components/providers/QueryProvider";
import "../recruiter/workspace.css";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
    await requireUser("admin");

    return (
        <QueryProvider>
            <div className="admin-workspace min-h-dvh bg-background text-foreground min-[60rem]:flex">
                <a href="#admin-content" className="sr-only fixed top-3 left-3 z-50 rounded-lg bg-surface px-4 py-3 text-primary focus:not-sr-only">
                    Skip to content
                </a>
                <SideBar />

                <main id="admin-content" tabIndex={-1} className="min-w-0 flex-1">
                    {children}
                </main>
            </div>
        </QueryProvider>
    );
}
