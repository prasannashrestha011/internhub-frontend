"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, LayoutDashboard, Menu, ShieldCheck, Users, X } from "lucide-react";
import SidebarLogoutButton from "@/src/components/Auth/SidebarLogoutButton";
import { cn } from "@/lib/utils";

const navItems = [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Employer approvals", href: "/admin/employers", icon: Building2 },
    { label: "User directory", href: "/admin/users", icon: Users },
];

export default function SideBar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <aside aria-label="Admin workspace" className="relative flex flex-col border-b border-border bg-card min-[60rem]:sticky min-[60rem]:top-0 min-[60rem]:h-dvh min-[60rem]:w-56 min-[60rem]:shrink-0 min-[60rem]:border-r min-[60rem]:border-b-0">
            <div className="flex min-h-16 items-center justify-between px-4 min-[60rem]:min-h-20 min-[60rem]:px-6">
                <Link href="/admin/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-3 text-base font-semibold">
                    <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-muted text-sm">in</span>
                    Admin Portal
                </Link>
                <button type="button" onClick={() => setIsOpen(open => !open)} aria-label={isOpen ? "Close navigation" : "Open navigation"} aria-expanded={isOpen} aria-controls="admin-navigation" className="grid size-11 place-items-center rounded-lg text-text-secondary hover:bg-muted min-[60rem]:hidden">
                    {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                </button>
            </div>
            <div id="admin-navigation" className={cn("min-h-0 flex-1 flex-col overflow-y-auto min-[60rem]:flex", isOpen ? "flex" : "hidden")}>
                <nav aria-label="Admin navigation" className="grid gap-1 border-t border-border px-4 py-2 min-[60rem]:border-t-0">
                    {navItems.map(({ label, href, icon: Icon }) => {
                        const isActive = pathname === href || pathname.startsWith(`${href}/`);
                        return (
                            <Link key={href} href={href} onClick={() => setIsOpen(false)} aria-current={isActive ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none", isActive ? "bg-primary-subtle text-primary" : "text-text-secondary hover:bg-muted hover:text-foreground")}>
                                <Icon aria-hidden="true" className="size-[18px] shrink-0 stroke-[1.5]" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="mt-auto px-4 pt-6 pb-3">
                    <div className="mb-4 flex items-center gap-3 py-2">
                        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-text-secondary"><ShieldCheck className="size-[18px] stroke-[1.5]" /></span>
                        <div>
                            <p className="text-[13px] font-medium">Administrator</p>
                            <p className="text-xs text-muted-foreground">Management access enabled</p>
                        </div>
                    </div>
                    <div className="border-t border-border pt-2"><SidebarLogoutButton onNavigate={() => setIsOpen(false)} /></div>
                </div>
            </div>
        </aside>
    );
}
