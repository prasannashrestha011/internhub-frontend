import { requireUser } from "@/src/lib/auth";
import SideBar from "@/src/components/RecruiterProfile/SideBar";
import QueryProvider from "@/src/components/providers/QueryProvider";
import { RecruiterInitializer } from "@/src/components/providers/RecruiterInitializer";
import "./workspace.css";

export default async function RecruiterLayout({ children }: LayoutProps<"/">) {
    await requireUser("employer");

    return (
        <RecruiterInitializer>
            <div className="recruiter-workspace min-h-dvh bg-background text-foreground min-[60rem]:flex">
                <a href="#employer-content" className="sr-only fixed top-3 left-3 z-50 rounded-lg bg-surface px-4 py-3 text-primary focus:not-sr-only">
                    Skip to content
                </a>
                <SideBar />
                <main id="employer-content" tabIndex={-1} className="min-w-0 flex-1">
                    <QueryProvider>{children}</QueryProvider>
                </main>
            </div>
        </RecruiterInitializer>
    );
}
