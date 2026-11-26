import Link from "next/link";
import { MapPin } from "lucide-react";

import { CompanyLogo } from "@/src/components/shared/CompanyLogo";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Internship } from "@/src/types/internship";
import { formatRelativeTime, formatStipend } from "@/src/utils/internship";

export function InternshipCard({ internship }: { internship: Internship }) {
    const organizationName = internship.issuer?.organization_name || "Employer";

    return (
        <Card className="relative min-w-0 gap-0 rounded-lg border border-comfy-line bg-comfy-surface p-4 text-comfy-ink ring-0 transition-colors hover:border-comfy-border-hover focus-within:border-comfy-accent motion-reduce:transition-none" role="article" aria-labelledby={`internship-${internship.id}`}>
            <CompanyLogo src={internship.issuer?.organization_logo} name={organizationName} className="mb-3" />
            <h3 id={`internship-${internship.id}`} className="text-base leading-snug font-semibold wrap-anywhere">
                <Link href={`/internships/${internship.id}`} className="after:absolute after:inset-0 hover:text-comfy-accent">
                    {internship.title}
                </Link>
            </h3>
            <p className="mt-1 text-sm text-comfy-secondary wrap-anywhere">{organizationName}</p>
            {internship.description && <p className="mt-3 line-clamp-3 text-sm leading-5 text-comfy-secondary wrap-anywhere">{internship.description}</p>}
            <div className="mt-auto pt-4">
                <div className="flex flex-wrap gap-1.5">
                    {[internship.work_mode, internship.internship_type].filter(Boolean).map((label) => (
                        <Badge key={label} className="rounded bg-comfy-accent-soft text-comfy-accent capitalize">{label}</Badge>
                    ))}
                </div>
                <p className="mt-3 font-semibold wrap-anywhere">{formatStipend(internship)}</p>
                <p className="mt-1 flex items-start gap-1 text-xs leading-5 text-comfy-secondary wrap-anywhere">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    {internship.location || "Location flexible"}
                </p>
                {internship.created_at && <p className="mt-1 text-xs text-comfy-muted">Posted {formatRelativeTime(internship.created_at)}</p>}
            </div>
        </Card>
    );
}

export function InternshipCardSkeleton() {
    return (
        <div className="min-w-0 rounded-lg border border-comfy-line bg-comfy-surface p-4 [&_[data-slot=skeleton]]:bg-comfy-raised" aria-hidden="true">
            <Skeleton className="mb-3 size-10 rounded-md" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="mt-1 h-4 w-1/2" />
            <Skeleton className="mt-3 h-14 w-full" />
            <Skeleton className="mt-4 h-5 w-1/2" />
            <Skeleton className="mt-3 h-5 w-2/3" />
            <Skeleton className="mt-1 h-4 w-1/2" />
        </div>
    );
}
