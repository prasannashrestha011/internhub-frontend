import { requireUser } from "@/src/lib/auth";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, ClipboardCheck, ShieldCheck, Users } from "lucide-react";
import { AdminPageHeader } from "@/src/components/Admin/AdminPageHeader";

const workspaceLinks = [
    {
        title: "Approve employers",
        description: "Review employer profiles and approve or reject publishing access.",
        href: "/admin/employers",
        action: "Open review queue",
        icon: Building2,
    },
    {
        title: "Manage users",
        description: "Browse the complete user directory and quickly find students, recruiters, or admins.",
        href: "/admin/users",
        action: "View user directory",
        icon: Users,
    },
];

const workflow = [
    {
        title: "Open the review queue",
        description: "Open the employer profiles awaiting approval.",
        icon: ClipboardCheck,
    },
    {
        title: "Read the company profile",
        description: "Check the company name, contact details, and website.",
        icon: ShieldCheck,
    },
    {
        title: "Record the decision",
        description: "Approve or reject employer access.",
        icon: CheckCircle2,
    },
];

export default async function AdminDashboardPage() {
    await requireUser("admin");

    return (
        <div className="admin-page">
            <AdminPageHeader
                title="Overview"
                description="Review access requests and manage the people using Intern Hub from one focused workspace."
            />

            <section className="mt-10" aria-labelledby="admin-actions-title">
                <h2 id="admin-actions-title" className="workspace-section-title">Admin tools</h2>
                <p className="workspace-body mt-1 text-text-muted">Choose an area to continue.</p>
                <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                    {workspaceLinks.map(({ title, description, href, action, icon: Icon }) => (
                        <Link key={href} href={href} className="group flex flex-wrap items-center gap-4 p-5 transition-colors hover:bg-muted sm:flex-nowrap sm:gap-5 sm:p-6">
                            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted text-text-secondary">
                                <Icon className="size-5 stroke-[1.5]" />
                            </span>
                            <div className="min-w-0 flex-1 basis-48">
                                <h3 className="text-base font-medium">{title}</h3>
                                <p className="workspace-body mt-1 max-w-xl text-text-secondary">{description}</p>
                            </div>
                            <span className="flex items-center gap-2 text-sm font-medium text-primary">
                                {action}<ArrowRight aria-hidden="true" className="size-4 stroke-[1.5]" />
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mt-10 border-t border-border pt-8" aria-labelledby="review-workflow-title">
                <h2 id="review-workflow-title" className="workspace-section-title">Employer approval</h2>
                <p className="workspace-body mt-1 text-text-muted">Employers need admin approval before publishing internships.</p>
                <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
                    {workflow.map(({ title, description, icon: Icon }, index) => (
                        <li key={title}>
                            <div className="flex items-center gap-2 text-sm text-text-secondary">
                                <Icon aria-hidden="true" className="size-[18px] stroke-[1.5]" />
                                Step {index + 1}
                            </div>
                            <h3 className="mt-3 text-sm font-medium">{title}</h3>
                            <p className="workspace-body mt-1 text-text-secondary">{description}</p>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    );
}
