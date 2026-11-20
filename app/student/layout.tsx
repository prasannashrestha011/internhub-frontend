import { requireUser } from "@/src/lib/auth";
import SideBar from "@/src/components/StudentProfile/SideBar";
import QueryProvider from "@/src/components/providers/QueryProvider";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
    await requireUser("student");

    return (
        <div className="student-workspace min-h-dvh bg-background text-foreground md:flex md:max-[60rem]:has-[>:is([data-dashboard-sidebar],[data-profile-editor-sidebar],[data-applications-sidebar])]:block">
            <a href="#student-content" className="sr-only fixed top-3 left-3 z-50 rounded-lg bg-white px-4 py-3 text-primary focus:not-sr-only">
                Skip to content
            </a>
            <SideBar />
            <main id="student-content" tabIndex={-1} className="min-w-0 flex-1">
                <QueryProvider>{children}</QueryProvider>
            </main>
        </div>
    );
}
