"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import SidebarLogoutButton from "@/src/components/Auth/SidebarLogoutButton";
import { useAuthStore } from "@/src/context/useAuth";

export default function InternshipsLayoutShell({ children }: { children: ReactNode }) {
    const { user, status, initializeAuth } = useAuthStore();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const dashboardHref = user?.role === "student" ? "/student/dashboard"
        : user?.role === "employer" ? "/recruiter/dashboard" : null;
    const links = [
        { label: "Browse internships", href: "/internships" },
        ...(dashboardHref ? [{ label: "Dashboard", href: dashboardHref }] : []),
        ...(user?.role === "student" ? [
            { label: "My applications", href: "/student/applications" },
            { label: "My profile", href: "/student/profile" },
        ] : []),
    ];
    const closeMenus = () => { setMobileOpen(false); setAccountOpen(false); };
    const navigationLinks = links.map(({ label, href }) => (
        <Link key={href} href={href} onClick={closeMenus} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-ink aria-[current=page]:bg-comfy-accent-soft aria-[current=page]:text-comfy-accent min-[800px]:relative min-[800px]:rounded-none min-[800px]:aria-[current=page]:bg-transparent min-[800px]:after:absolute min-[800px]:after:inset-x-3 min-[800px]:after:-bottom-px min-[800px]:after:h-0.5 min-[800px]:aria-[current=page]:after:bg-comfy-accent"
            aria-current={pathname === href || (href === "/internships" && pathname.startsWith("/internships/")) ? "page" : undefined}>
            {label}
        </Link>
    ));
    const guestLinks = status === "unauthenticated" && <>
        <Link href="/login" onClick={closeMenus} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-ink aria-[current=page]:bg-comfy-accent-soft aria-[current=page]:text-comfy-accent aria-[current=page]:underline aria-[current=page]:underline-offset-4">Sign in</Link>
        <Link href="/register" onClick={closeMenus} className="flex min-h-11 items-center rounded-lg bg-comfy-accent px-3 py-2.5 text-sm font-medium text-white hover:bg-comfy-accent-hover">Create account</Link>
    </>;

    useEffect(() => { void initializeAuth(); }, [initializeAuth]);

    return <div className={pathname === "/internships" ? "flex h-dvh flex-col" : "contents"}>
        <header className="sticky top-0 z-30 shrink-0 border-b border-comfy-line bg-comfy-surface font-sans text-comfy-ink [color-scheme:light] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-comfy-accent selection:bg-comfy-selection">
            <div className="mx-auto flex min-h-18 w-[calc(100%-40px)] max-w-[1440px] items-center gap-2 min-[800px]:w-[calc(100%-64px)] min-[800px]:gap-4 min-[1100px]:w-[calc(100%-96px)] min-[1100px]:gap-6 min-[1600px]:max-w-[1600px]">
                <Link href={dashboardHref ?? "/"} className="inline-flex min-h-11 shrink-0 items-center gap-3 text-[17px] font-semibold" onClick={closeMenus}>
                    <span className="grid size-8 place-items-center rounded-lg bg-comfy-accent text-lg text-white" aria-hidden="true">in</span>Student Portal
                </Link>
                <nav className="hidden self-stretch items-stretch gap-2 min-[800px]:flex" aria-label="Main navigation">{navigationLinks}</nav>
                <div className="ml-auto flex items-center gap-2">
                    <div className="hidden items-center gap-2 min-[800px]:flex">{guestLinks}</div>
                    {user && <Popover open={accountOpen} onOpenChange={setAccountOpen}>
                        <PopoverTrigger className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-comfy-raised" aria-label={`Account for ${user.full_name}`}>
                            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-comfy-line bg-comfy-paper text-xs font-medium" aria-hidden="true">{user.full_name.split(/\s+/).filter(Boolean).slice(0, 2).map(name => name[0]).join("").toUpperCase() || "U"}</span>
                            <span className="hidden max-w-35 truncate min-[1100px]:block">{user.full_name}</span>
                            <ChevronDown size={16} aria-hidden="true" />
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[min(280px,calc(100vw-32px))] border border-comfy-line bg-comfy-surface font-sans text-comfy-ink shadow-[0_8px_24px_#2025220f] [color-scheme:light] [--text-secondary:var(--color-comfy-secondary)] [--text-muted:var(--color-comfy-muted)] [--sidebar-ring:var(--color-comfy-accent)] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-comfy-accent motion-reduce:animate-none">
                            <p className="px-3 py-2 text-sm font-medium wrap-anywhere">{user.full_name}</p>
                            <nav aria-label="Account navigation" className="grid gap-1">
                                {dashboardHref && <Link href={dashboardHref} onClick={closeMenus} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-ink aria-[current=page]:bg-comfy-accent-soft aria-[current=page]:text-comfy-accent aria-[current=page]:underline aria-[current=page]:underline-offset-4">Dashboard</Link>}
                                {user.role === "student" && <>
                                    <Link href="/student/profile" onClick={closeMenus} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-ink aria-[current=page]:bg-comfy-accent-soft aria-[current=page]:text-comfy-accent aria-[current=page]:underline aria-[current=page]:underline-offset-4">My profile</Link>
                                    <Link href="/student/profile/documents" onClick={closeMenus} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-ink aria-[current=page]:bg-comfy-accent-soft aria-[current=page]:text-comfy-accent aria-[current=page]:underline aria-[current=page]:underline-offset-4">My CV</Link>
                                </>}
                                {user.role === "employer" && <Link href="/recruiter/profile" onClick={closeMenus} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-ink aria-[current=page]:bg-comfy-accent-soft aria-[current=page]:text-comfy-accent aria-[current=page]:underline aria-[current=page]:underline-offset-4">Company profile</Link>}
                            </nav>
                            <div className="border-t border-comfy-line pt-2"><SidebarLogoutButton onNavigate={closeMenus} /></div>
                        </PopoverContent>
                    </Popover>}
                    <div className="block min-[800px]:hidden">
                        <Popover open={mobileOpen} onOpenChange={setMobileOpen}>
                            <PopoverTrigger className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-comfy-raised" aria-label="Navigation menu"><Menu size={22} aria-hidden="true" /></PopoverTrigger>
                            <PopoverContent align="end" className="w-[min(280px,calc(100vw-32px))] border border-comfy-line bg-comfy-surface font-sans text-comfy-ink shadow-[0_8px_24px_#2025220f] [color-scheme:light] [--text-secondary:var(--color-comfy-secondary)] [--text-muted:var(--color-comfy-muted)] [--sidebar-ring:var(--color-comfy-accent)] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-comfy-accent motion-reduce:animate-none">
                                <nav aria-label="Mobile navigation" className="grid gap-1">{navigationLinks}{guestLinks}</nav>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
            </div>
        </header>
        {children}
    </div>;
}
