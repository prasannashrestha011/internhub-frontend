"use client";

import { Banknote, Clock3, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Internship } from "@/src/types/internship";
import { formatRelativeTime, formatStipend } from "@/src/utils/internship";

export function InternshipCard({ internship, selected, onSelect }: {
    internship: Internship;
    selected: boolean;
    onSelect: (id: string) => void;
}) {
    const organizationName = internship.issuer?.organization_name || "Employer";

    return (
        <Card className="min-w-0 gap-0 rounded-lg border border-comfy-line bg-comfy-surface py-0 text-comfy-ink shadow-none ring-0 transition-colors hover:border-comfy-border-hover data-[selected=true]:border-comfy-accent motion-reduce:transition-none" role="article" data-selected={selected} aria-labelledby={`internship-${internship.id}`}>
            <CardHeader className="flex items-center gap-3 border-b border-comfy-line px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-comfy-raised text-sm font-semibold text-comfy-secondary" aria-hidden="true">{getInitials(organizationName)}</span>
                <div className="min-w-0">
                    <h3 className="text-base leading-6 font-semibold" id={`internship-${internship.id}`}>
                        <button type="button" aria-pressed={selected} aria-controls={selected ? "internship-details" : undefined} onClick={() => onSelect(internship.id)} className="cursor-pointer bg-transparent p-0 text-left text-inherit hover:text-comfy-accent">{internship.title}</button>
                    </h3>
                    <p className="mt-0.5 text-sm leading-5 text-comfy-accent">{organizationName}</p>
                </div>
            </CardHeader>
            <CardContent className="grid gap-2 px-4 pt-3 text-sm leading-5 text-comfy-secondary">
                <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {internship.location || "Location flexible"}
                </p>
                <p className="flex items-center gap-2">
                    <Banknote className="size-4 shrink-0" aria-hidden="true" />
                    {formatStipend(internship)}
                </p>
            </CardContent>
            <CardFooter className="justify-between gap-3 rounded-none border-0 bg-transparent px-4 pt-2 pb-3">
                <p className="flex items-center gap-1.5 text-[13px] leading-5 text-comfy-secondary">
                    {internship.created_at && <><Clock3 className="size-3.5 shrink-0" aria-hidden="true" />Posted {formatRelativeTime(internship.created_at)}</>}
                </p>
                <Button type="button" variant="outline" size="sm" aria-pressed={selected} aria-controls={selected ? "internship-details" : undefined} onClick={() => onSelect(internship.id)} className="min-h-9 border-comfy-border-control bg-comfy-surface text-sm text-comfy-accent hover:bg-comfy-accent-soft hover:text-comfy-accent" aria-label={`View ${internship.title}`}>
                    Details
                </Button>
            </CardFooter>
        </Card>
    );
}

export function InternshipCardSkeleton() {
    return (
        <div className="rounded-lg border border-comfy-line bg-comfy-surface [&_[data-slot=skeleton]]:bg-comfy-raised" aria-hidden="true">
            <div className="flex items-center gap-3 border-b border-comfy-line px-4 py-3">
                <Skeleton className="size-9 rounded-lg" />
                <div className="grid gap-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-24" />
                </div>
            </div>
            <div className="grid gap-2 px-4 pt-3">
                <Skeleton className="h-3 w-36" />
                <Skeleton className="h-3 w-28" />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-3">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-9 w-16" />
            </div>
        </div>
    );
}

function getInitials(value: string) {
    return value.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "E";
}
