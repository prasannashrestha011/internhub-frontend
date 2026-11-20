"use client";

import { useState } from "react";
import { Building2, Check, ExternalLink, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminService } from "@/src/services/admin";
import { PaginationBar } from "@/src/components/shared/PaginationBar";
import { AdminPageHeader } from "./AdminPageHeader";

const approvalStyles = {
    pending: "border-warning/30 bg-warning-subtle text-warning-active",
    approved: "border-success/30 bg-success-subtle text-success-hover",
    rejected: "border-error/30 bg-error-subtle text-error-hover",
};

export default function EmployersList() {
    const [page, setPage] = useState(1);
    const client = useQueryClient();
    const employers = useQuery({ queryKey: ["admin-employers", page], queryFn: () => adminService.listEmployers(page) });
    const approval = useMutation({
        mutationFn: ({ id, status }: {
            id: string;
            status: "approved" | "rejected";
        }) => adminService.updateEmployerApproval(id, status),
        onSuccess: () => client.invalidateQueries({ queryKey: ["admin-employers"] }),
    });

    return (
        <div className="admin-page">
            <AdminPageHeader
                title="Employer approvals"
                description="Review company details and approve employers to publish internships."
            />

            <section aria-label="Employer profiles" className="mt-8 space-y-4">
                {employers.isError && (
                    <Alert variant="destructive" className="flex flex-wrap items-center justify-between gap-3">
                        <p>Unable to load employers.</p>
                        <Button variant="outline" onClick={() => void employers.refetch()}>Retry</Button>
                    </Alert>
                )}
                {approval.isError && <Alert variant="destructive">Unable to save the approval decision. Please try again.</Alert>}
                {employers.isLoading ? (
                    <div role="status" aria-label="Loading employers" className="space-y-4">
                        <span className="sr-only">Loading employers…</span>
                        <Skeleton className="h-56 w-full rounded-xl" />
                        <Skeleton className="h-56 w-full rounded-xl" />
                    </div>
                ) : employers.data?.data.length === 0 ? (
                    <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center">
                        <Building2 aria-hidden="true" className="mx-auto size-7 stroke-[1.5] text-text-muted" />
                        <h2 className="mt-4 text-base font-medium">No employer profiles yet</h2>
                        <p className="mt-2 text-sm text-text-secondary">There are no employer profiles to review.</p>
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {employers.data?.data.map(profile => (
                            <li key={profile.id} className="rounded-xl border border-border bg-surface">
                                <div className="p-5 sm:p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <h2 className="min-w-0 text-lg font-medium wrap-anywhere">{profile.organization_name}</h2>
                                        <Badge variant="outline" className={`rounded px-2 py-0.5 font-normal capitalize ${approvalStyles[profile.verification_status]}`}>
                                            {profile.verification_status}
                                        </Badge>
                                    </div>
                                    <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 sm:gap-6">
                                        <div className="min-w-0">
                                            <dt className="text-xs text-text-muted">Contact</dt>
                                            <dd className="mt-1 wrap-anywhere">{profile.user?.full_name || "Not provided"}</dd>
                                            {profile.user?.email && <dd className="mt-1 text-text-secondary wrap-anywhere">{profile.user.email}</dd>}
                                        </div>
                                        <div className="min-w-0">
                                            <dt className="text-xs text-text-muted">Address</dt>
                                            <dd className="mt-1 text-text-secondary wrap-anywhere">{profile.organization_address || "Not provided"}</dd>
                                        </div>
                                    </dl>
                                    {profile.organization_about && <p className="mt-5 max-w-3xl text-sm leading-relaxed whitespace-pre-line text-text-secondary wrap-anywhere">{profile.organization_about}</p>}
                                    {profile.organization_website && /^https?:\/\//i.test(profile.organization_website) && (
                                        <a className="mt-4 inline-flex min-h-11 items-center gap-2 rounded text-sm text-primary underline-offset-4 hover:underline" href={profile.organization_website} target="_blank" rel="noreferrer">
                                            Company website <ExternalLink aria-hidden="true" className="size-3.5" />
                                            <span className="sr-only">(opens in a new tab)</span>
                                        </a>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-3 border-t border-border px-5 py-4 sm:px-6">
                                    <Button aria-label={`Approve ${profile.organization_name}`} disabled={approval.isPending || profile.verification_status === "approved"} onClick={() => approval.mutate({ id: profile.id, status: "approved" })} className="px-4 hover:bg-primary-hover">
                                        <Check aria-hidden="true" />Approve
                                    </Button>
                                    <Button variant="outline" aria-label={`Reject ${profile.organization_name}`} disabled={approval.isPending || profile.verification_status === "rejected"} onClick={() => approval.mutate({ id: profile.id, status: "rejected" })} className="bg-surface px-4 text-text-secondary hover:bg-error-subtle hover:text-error-hover">
                                        <X aria-hidden="true" />Reject
                                    </Button>
                                    {approval.isPending && approval.variables?.id === profile.id && <p role="status" className="self-center text-sm text-text-secondary">Saving decision…</p>}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
            {!employers.isError && !employers.isLoading && (
                <div className="mt-6">
                    <PaginationBar currentPage={page} totalPages={employers.data?.pagination?.total_pages ?? 1} onPageChange={setPage} />
                </div>
            )}
        </div>
    );
}
