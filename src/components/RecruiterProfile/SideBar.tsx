"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Briefcase, Users, Building2, Menu, X } from "lucide-react";
import SidebarLogoutButton from "@/src/components/Auth/SidebarLogoutButton";
import { useRecruiterProfileStore } from "@/src/context/useRecruiterProfile";
import { cn } from "@/lib/utils";

const navItems = [
    { label: "Dashboard", href: "/recruiter/dashboard", icon: LayoutDashboard },
    { label: "Internships", href: "/recruiter/internships/list", icon: Briefcase },
    { label: "Candidates", href: "/recruiter/candidates", icon: Users },
    { label: "Company profile", href: "/recruiter/profile", icon: Building2 },
];

export default function SideBar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const profile = useRecruiterProfileStore(state => state.profile);

    return (
        <aside aria-label="Employer workspace" className="employer-sidebar relative flex flex-col border-b border-border bg-card min-[60rem]:sticky min-[60rem]:top-0 min-[60rem]:h-dvh min-[60rem]:w-56 min-[60rem]:shrink-0 min-[60rem]:border-r min-[60rem]:border-b-0">
            <div className="employer-brand-row flex min-h-16 items-center justify-between px-4 min-[60rem]:min-h-20 min-[60rem]:px-6">
                <Link href="/recruiter/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-3 text-base font-semibold">
                    <span aria-hidden="true" className="employer-brand-mark grid size-8 place-items-center rounded-lg bg-muted text-sm">in</span>
                    Employer Portal
                </Link>
                <button type="button" onClick={() => setIsOpen(open => !open)} aria-label={isOpen ? "Close navigation" : "Open navigation"} aria-expanded={isOpen} aria-controls="employer-navigation" className="grid size-11 place-items-center rounded-lg text-text-secondary hover:bg-muted min-[60rem]:hidden">
                    {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                </button>
            </div>
            <div id="employer-navigation" className={cn("min-h-0 flex-1 flex-col overflow-y-auto min-[60rem]:flex", isOpen ? "flex" : "hidden")}>
                <nav aria-label="Employer navigation" className="grid gap-1 border-t border-border px-4 py-2 min-[60rem]:border-t-0">
                    {navItems.map(({ label, href, icon: Icon }) => {
                        const isActive = pathname === href || pathname.startsWith(`${href}/`) || (href.includes("/internships/") && pathname.startsWith("/recruiter/internships/"));
                        return (
                            <Link key={href} href={href} onClick={() => setIsOpen(false)} aria-current={isActive ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none", isActive ? "bg-primary-subtle text-primary" : "text-text-secondary hover:bg-muted hover:text-foreground")}>
                                <Icon aria-hidden="true" className="size-[18px] shrink-0 stroke-[1.5]" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="employer-account mt-auto px-4 pt-6 pb-3">
                    {profile && <Link href="/recruiter/profile" onClick={() => setIsOpen(false)} className="mb-4 flex min-w-0 items-center gap-3 rounded-lg py-2">
                        <Avatar className="size-9 shrink-0"><AvatarImage src={profile.organization_logo} alt={profile.organization_name} className="object-contain" /><AvatarFallback><Building2 className="size-[18px] stroke-[1.5]" /></AvatarFallback></Avatar>
                        <span className="min-w-0">
                            <span className="block truncate text-[13px] font-medium">{profile.organization_name}</span>
                            <span className="block text-xs text-muted-foreground">Company profile</span>
                        </span>
                    </Link>}
                    <div className="border-t border-border pt-2"><SidebarLogoutButton onNavigate={() => setIsOpen(false)} /></div>
                </div>
            </div>
        </aside>
    );
}
