import type { ReactNode } from "react";

interface AdminPageHeaderProps {
    title: string;
    description: string;
    action?: ReactNode;
}

export function AdminPageHeader({
    title,
    description,
    action,
}: AdminPageHeaderProps) {
    return (
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                <h1 className="workspace-page-title text-text-primary">{title}</h1>
                <p className="workspace-body mt-2 max-w-2xl text-text-secondary">
                    {description}
                </p>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </header>
    );
}
