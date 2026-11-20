"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, User, Menu, X, ClipboardList, Search } from "lucide-react";
import { useStudentProfileStore } from "@/src/context/useStudentProfile";
import SidebarLogoutButton from "@/src/components/Auth/SidebarLogoutButton";
import { cn } from "@/lib/utils";

const navItems = [
    { label: "Browse internships", href: "/internships", icon: Search },
    { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { label: "Applications", href: "/student/applications", icon: ClipboardList },
    { label: "My CV", href: "/student/profile/documents", icon: FileText, requiresProfile: true },
    { label: "My profile", href: "/student/profile", icon: User },
];

export default function SideBar() {
    const pathname = usePathname();
    const isDashboard = pathname === "/student/dashboard";
    const isProfileView = pathname === "/student/profile";
    const isProfileEditor = pathname === "/student/profile/upsert";
    const isApplications = pathname === "/student/applications";
    const usesPaperLayout = isDashboard || isProfileEditor || isApplications;
    const [isOpen, setIsOpen] = useState(false);
    const { profile, fetchProfile } = useStudentProfileStore();

    useEffect(() => {
        if (!profile && !isProfileView && !isProfileEditor) void fetchProfile();
    }, [profile, fetchProfile, isProfileView, isProfileEditor]);

    const initials = profile?.full_name
        ? profile.full_name.split(" ").map((name) => name[0]).join("").toUpperCase().slice(0, 2)
        : "ST";

    return (
        <aside
            aria-label="Student Portal"
            data-applications-sidebar={isApplications ? "" : undefined}
            data-dashboard-sidebar={isDashboard ? "" : undefined}
            data-profile-editor-sidebar={isProfileEditor ? "" : undefined}
            className={`student-workspace bg-[#4018a0] text-white [--text-secondary:#e4dafb] [--text-muted:#e4dafb] [--muted-foreground:#e4dafb] [--border:#ffffff26] [--sidebar-ring:#fff] [&_:focus-visible]:outline-white [&_button:hover]:bg-white/9 [&_button:hover]:text-white sticky top-0 z-30 flex flex-col border-b border-border ${usesPaperLayout ? "max-[60rem]:relative min-[60rem]:h-dvh min-[60rem]:w-56 min-[60rem]:shrink-0 min-[60rem]:border-b-0" : "md:h-dvh md:w-[248px] md:shrink-0 md:border-b-0"}`}
        >
            <div className={`flex min-h-16 items-center justify-between ${usesPaperLayout ? "px-4 min-[60rem]:min-h-20 min-[60rem]:px-6" : "px-5 md:min-h-[88px] md:px-6"}`}>
                <Link href="/student/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-3 text-base font-semibold">
                    <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-white text-sm text-[#4018a0]">in</span>
                    Student Portal
                </Link>
                <button
                    type="button"
                    onClick={() => setIsOpen((open) => !open)}
                    className={`grid size-11 place-items-center rounded-lg text-text-secondary hover:bg-muted ${usesPaperLayout ? "min-[60rem]:hidden" : "md:hidden"}`}
                    aria-label={isOpen ? "Close navigation" : "Open navigation"}
                    aria-expanded={isOpen}
                    aria-controls="student-navigation"
                >
                    {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                </button>
            </div>

            <div id="student-navigation" className={`${isOpen ? "flex" : "hidden"} min-h-0 flex-1 flex-col overflow-y-auto ${usesPaperLayout ? "min-[60rem]:flex" : "md:flex"}`}>
                <nav aria-label="Main navigation" className={`grid gap-3 border-t border-border pt-6 pr-0 ${usesPaperLayout ? "pb-2 pl-4 min-[60rem]:border-t-0" : "pb-3 pl-3 md:border-t-0"}`}>
                    {navItems.filter(({ requiresProfile }) => !requiresProfile || profile !== null).map(({ label, href, icon: Icon }) => {
                        const isActive = pathname === href || (href === "/student/profile" && pathname === "/student/profile/upsert");

                        return (
                            <Link
                                key={href}
                                href={href}
                                onClick={() => setIsOpen(false)}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "relative flex min-h-12 items-center gap-3 rounded-l-3xl px-3 py-2 text-sm transition-colors motion-reduce:transition-none",
                                    usesPaperLayout && "font-medium whitespace-nowrap",
                                    isActive
                                        ? "bg-background font-medium text-[#4018a0] focus-visible:outline-[#4018a0]! focus-visible:outline-offset-[-5px] before:pointer-events-none before:absolute before:right-0 before:-top-6 before:size-6 before:bg-[radial-gradient(circle_at_top_left,transparent_23.5px,var(--background)_24px)] before:content-[''] after:pointer-events-none after:absolute after:right-0 after:-bottom-6 after:size-6 after:bg-[radial-gradient(circle_at_bottom_left,transparent_23.5px,var(--background)_24px)] after:content-['']"
                                        : "text-text-secondary hover:bg-white/9 hover:text-white",
                                )}
                            >
                                <Icon aria-hidden="true" className={`size-[18px] shrink-0 stroke-[1.5] ${isActive ? "text-inherit" : isDashboard ? "text-text-secondary" : "text-muted-foreground"}`} />
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                <div className={`mt-auto ${usesPaperLayout ? "px-4 pb-3" : "px-6 pt-4 pb-6"}`}>
                    {profile && (
                        <Link href="/student/profile" onClick={() => setIsOpen(false)} className="mb-4 flex items-center gap-3 rounded-lg py-2">
                            <Avatar className="size-9 shrink-0"><AvatarImage src={profile.profile_picture} alt={profile.full_name} className="object-cover" /><AvatarFallback>{initials}</AvatarFallback></Avatar>
                            <span className="min-w-0">
                                <span className="block truncate text-[13px] font-medium">{profile.full_name}</span>
                                <span className="block truncate text-xs text-muted-foreground">{profile.degree || "Student"}</span>
                            </span>
                        </Link>
                    )}
                    <div className="border-t border-border pt-2">
                        <SidebarLogoutButton onNavigate={() => setIsOpen(false)} />
                    </div>
                </div>
            </div>
        </aside>
    );
}
