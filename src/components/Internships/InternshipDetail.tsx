"use client";

import type { ReactNode } from "react";
import axios from "axios";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LoaderCircle, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CompanyLogo } from "@/src/components/shared/CompanyLogo";
import { useAuthStore } from "@/src/context/useAuth";
import { applicationService } from "@/src/services/application";
import { internshipService } from "@/src/services/internship";
import type { StudentApplicationSummary } from "@/src/types/application";
import { INTERNSHIP_STATUS, type Internship } from "@/src/types/internship";
import {
    formatDeadline,
    formatDuration,
    formatRelativeTime,
    formatStipend,
    splitCsv,
    workModeLabel,
} from "@/src/utils/internship";

export default function InternshipDetail({ id }: { id: string }) {
    const { data, error, isPending, isFetching, refetch } = useQuery({
        queryKey: ["internships", "detail", id],
        queryFn: async ({ signal }) => {
            const response = await internshipService.getInternshipById(id, signal);

            if (!response.success || !response.data) {
                throw new Error(response.message || "This internship could not be found.");
            }

            return response.data;
        },
        retry: 1,
        staleTime: 60_000,
    });

    return (
        <div className="@container min-h-dvh overflow-x-clip bg-comfy-paper font-sans text-base leading-normal text-comfy-ink [color-scheme:light] caret-comfy-accent [&_svg]:shrink-0 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-comfy-accent selection:bg-comfy-selection">

            <main className="mx-auto w-[calc(100%-32px)] max-w-[1000px] pt-8 pb-16 @min-[34rem]:w-[calc(100%-48px)] @min-[34rem]:pt-10 @min-[54rem]:w-[calc(100%-64px)]">
                {isPending ? (
                    <DetailSkeleton />
                ) : data ? (
                    <DetailContent internship={data} />
                ) : (
                    <section className="grid justify-items-start gap-4 rounded-xl border border-comfy-line bg-comfy-surface p-4 @min-[34rem]:p-6 @min-[54rem]:p-8">
                        <h1 className="min-w-0 text-[32px] leading-[1.12] font-semibold tracking-[-.04em] text-balance wrap-break-word @min-[34rem]:text-4xl @min-[54rem]:text-[42px]">Internship unavailable</h1>
                        <p className="max-w-[65ch] text-pretty whitespace-pre-line text-comfy-secondary">
                            {error instanceof Error && error.message
                                ? error.message
                                : "This internship may have expired or been removed."}
                        </p>
                        <Button type="button" className="inline-flex h-auto min-h-12 max-w-full translate-none items-center justify-center gap-2 rounded-lg border-0 bg-comfy-accent px-8 py-3 text-center text-base font-semibold whitespace-normal text-white transition-none enabled:hover:bg-comfy-accent-hover enabled:active:bg-comfy-accent-hover hover:bg-comfy-accent-hover" disabled={isFetching} onClick={() => void refetch()}>
                            {isFetching ? "Trying again" : "Try again"}
                        </Button>
                    </section>
                )}
            </main>
        </div>
    );
}

function DetailContent({ internship }: { internship: Internship }) {
    const issuer = internship.issuer;
    const organizationName = issuer?.organization_name || "Employer";
    const postedAt = formatRelativeTime(internship.created_at);
    const deadline = formatDeadline(internship.application_deadline);
    const requiredSkills = splitCsv(internship.required_skills);
    const preferredSkills = splitCsv(internship.preferred_skills);
    const applicationUrl = normalizeExternalUrl(internship.application_url);
    const organizationWebsite = normalizeExternalUrl(issuer?.organization_website);
    const [stipend, stipendPeriod] = formatStipend(internship).split(/(?=\/(?:mo|wk)$)/);
    const openings = internship.vacancy_count || 1;
    const applicationsClosed =
        internship.status !== INTERNSHIP_STATUS.PUBLISHED ||
        Boolean(deadline?.closed);

    return (
        <>
            <header className="mb-6 grid grid-cols-1 items-center gap-4 @min-[34rem]:mb-8 @min-[34rem]:grid-cols-[minmax(0,1fr)_auto] @min-[34rem]:gap-6">
                <div>
                    <h1 className="min-w-0 text-[32px] leading-[1.12] font-semibold tracking-[-.04em] text-balance wrap-break-word @min-[34rem]:text-4xl @min-[54rem]:text-[42px]">{internship.title}</h1>
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-medium">
                        <span className="inline-flex min-w-0 max-w-full items-center gap-2">
                            <CompanyLogo src={issuer?.organization_logo} name={organizationName} />
                            <span className="wrap-anywhere">{organizationName}</span>
                        </span>
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-comfy-secondary">
                        <span className="inline-flex items-center gap-1">
                            <MapPin size={16} strokeWidth={1.5} aria-hidden="true" />
                            {internship.location || "Location flexible"}
                        </span>
                        <Badge variant="outline" className="inline-block h-auto max-w-full rounded border border-comfy-line bg-comfy-surface px-2 py-1 text-[13px] leading-normal font-normal whitespace-normal text-comfy-secondary wrap-anywhere transition-none">{workModeLabel(internship.work_mode)}</Badge>
                        <Badge variant="outline" className="inline-block h-auto max-w-full rounded border border-comfy-line bg-comfy-surface px-2 py-1 text-[13px] leading-normal font-normal whitespace-normal text-comfy-secondary wrap-anywhere transition-none">
                            {internship.internship_type === "unpaid" ? "Unpaid internship" : "Paid internship"}
                        </Badge>
                        {postedAt ? <span className="text-comfy-muted">Posted {postedAt}</span> : null}
                    </div>
                </div>
                <ApplicationAction internshipId={internship.id} applicationsClosed={applicationsClosed} />
            </header>

            <dl className="grid grid-cols-2 rounded-xl border border-comfy-line bg-comfy-surface @min-[54rem]:grid-cols-4 [&>div]:px-3 [&>div]:py-4 @min-[34rem]:[&>div]:px-6 @min-[34rem]:[&>div]:py-6 @min-[54rem]:[&>div]:px-8 [&>div]:border-comfy-line [&>div:nth-child(even)]:border-l @max-[54rem]:[&>div:nth-child(n+3)]:border-t @min-[54rem]:[&>div+div]:border-l [&_dd]:mt-1 [&_dd]:text-[17px] [&_dd]:font-semibold [&_dd]:tracking-tight [&_dd]:tabular-nums [&_dd]:wrap-break-word @min-[34rem]:[&_dd]:text-xl" aria-label="Internship at a glance">
                <Fact label="Stipend">
                    {stipend}
                    {stipendPeriod ? <span className="text-sm font-medium text-comfy-secondary">{stipendPeriod}</span> : null}
                </Fact>
                <Fact label="Duration">{formatDuration(internship.duration, internship.duration_unit) || "Flexible"}</Fact>
                <Fact label="Openings">{openings} {openings === 1 ? "position" : "positions"}</Fact>
                <Fact label="Deadline">
                    {internship.application_deadline
                        ? <time dateTime={internship.application_deadline}>{formatDate(internship.application_deadline)}</time>
                        : "Open deadline"}
                    {deadline?.closed || deadline?.urgent ? (
                        <small className="block text-[13px] font-normal tracking-normal text-comfy-secondary">{deadline.closed ? deadline.label : `Closes ${deadline.label}`}</small>
                    ) : null}
                </Fact>
            </dl>

            <div className="mt-6 rounded-xl border border-comfy-line bg-comfy-surface">
                <DetailSection title="About the internship">
                    <p className="max-w-[65ch] text-pretty whitespace-pre-line text-comfy-secondary">{internship.description}</p>
                </DetailSection>

                {internship.responsibilities ? (
                    <DetailSection title="Responsibilities">
                        <p className="max-w-[65ch] text-pretty whitespace-pre-line text-comfy-secondary">{internship.responsibilities}</p>
                    </DetailSection>
                ) : null}

                <DetailSection title="Skills and requirements">
                    <div>
                        {requiredSkills.length > 0 || preferredSkills.length > 0 ? (
                            <dl className="grid grid-cols-1 gap-4 @min-[34rem]:grid-cols-2 @min-[34rem]:gap-6 [&_dd]:mt-2 [&_[data-slot=badge]]:bg-comfy-raised">
                                {requiredSkills.length > 0 ? <SkillGroup label="Required skills" skills={requiredSkills} /> : null}
                                {preferredSkills.length > 0 ? <SkillGroup label="Preferred skills" skills={preferredSkills} /> : null}
                            </dl>
                        ) : null}
                        <dl className="grid grid-cols-1 gap-4 @min-[34rem]:grid-cols-2 @min-[34rem]:gap-x-6 [&_dd]:mt-1 [&_dd]:wrap-break-word [&:not(:first-child)]:mt-6 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-comfy-line [&:not(:first-child)]:pt-6">
                            <Fact label="Education">{internship.required_education || "No specific education requirement"}</Fact>
                            <Fact label="Eligible programs">{internship.eligible_programs || "Open to all study programs"}</Fact>
                            <Fact label="Eligible semester">{internship.eligible_semester || "No semester restriction"}</Fact>
                            <Fact label="Working hours">{internship.working_hours || "Flexible schedule"}</Fact>
                        </dl>
                    </div>
                </DetailSection>

                {internship.benefits ? (
                    <DetailSection title="Benefits">
                        <p className="max-w-[65ch] text-pretty whitespace-pre-line text-comfy-secondary">{internship.benefits}</p>
                    </DetailSection>
                ) : null}

                <DetailSection title="Application details">
                    <dl className="grid grid-cols-1 gap-4 @min-[34rem]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @min-[34rem]:gap-6 [&_dd]:mt-1 [&_dd]:wrap-break-word">
                        <Fact label="Start date">
                            {internship.start_date
                                ? <time dateTime={internship.start_date}>{formatDate(internship.start_date)}</time>
                                : "Not specified"}
                        </Fact>
                        {internship.application_email ? (
                            <Fact label="Application email">
                                <a className="-my-2 inline-block min-h-11 py-2 text-comfy-accent underline decoration-1 underline-offset-3 wrap-anywhere hover:text-comfy-accent-hover" href={`mailto:${internship.application_email}`}>{internship.application_email}</a>
                            </Fact>
                        ) : null}
                        {applicationUrl ? (
                            <Fact label="Application URL">
                                <a className="-my-2 inline-block min-h-11 py-2 text-comfy-accent underline decoration-1 underline-offset-3 wrap-anywhere hover:text-comfy-accent-hover" href={applicationUrl} target="_blank" rel="noopener noreferrer">{internship.application_url}</a>
                            </Fact>
                        ) : null}
                    </dl>
                </DetailSection>

                {issuer?.organization_about || organizationWebsite ? (
                    <DetailSection title="About the employer">
                        <div>
                            {issuer?.organization_about ? <p className="max-w-[65ch] text-pretty whitespace-pre-line text-comfy-secondary">{issuer.organization_about}</p> : null}
                            {organizationWebsite ? (
                                <a className="-my-2 inline-block min-h-11 py-2 text-comfy-accent underline decoration-1 underline-offset-3 wrap-anywhere hover:text-comfy-accent-hover" href={organizationWebsite} target="_blank" rel="noopener noreferrer">Visit company website</a>
                            ) : null}
                        </div>
                    </DetailSection>
                ) : null}
            </div>
        </>
    );
}

function ApplicationAction({
    internshipId,
    applicationsClosed,
}: {
    internshipId: string;
    applicationsClosed: boolean;
}) {
    const user = useAuthStore((state) => state.user);
    const authStatus = useAuthStore((state) => state.status);
    const isStudent = user?.role.toLowerCase() === "student";
    const applicationQuery = useQuery({
        queryKey: ["student-applications", "internship", internshipId],
        queryFn: async ({ signal }) => {
            const response = await applicationService.findStudentApplicationForInternship(internshipId, signal);
            if (!response.success) {
                throw new Error(response.message || "Unable to verify your application status.");
            }
            return response.data;
        },
        enabled: authStatus === "authenticated" && isStudent,
        retry: (count, error) => !(axios.isAxiosError(error) && error.response?.status === 404) && count < 1,
        staleTime: 30_000,
    });

    if (authStatus === "idle" || authStatus === "loading") {
        return <p className="max-w-60 text-sm text-comfy-secondary" role="status">Checking your application status</p>;
    }

    if (authStatus === "unauthenticated" || !user) {
        return <Link href="/login" className={buttonVariants({ className: "inline-flex h-auto min-h-12 max-w-full translate-none items-center justify-center gap-2 rounded-lg border-0 bg-comfy-accent px-8 py-3 text-center text-base font-semibold whitespace-normal text-white transition-none enabled:hover:bg-comfy-accent-hover enabled:active:bg-comfy-accent-hover hover:bg-comfy-accent-hover" })}>Sign in to apply</Link>;
    }

    if (!isStudent) {
        return <p className="max-w-60 text-sm text-comfy-secondary">Only student accounts can apply.</p>;
    }

    if (applicationQuery.isPending) {
        return <p className="max-w-60 text-sm text-comfy-secondary" role="status">Checking your application status</p>;
    }

    if (applicationQuery.isError && axios.isAxiosError(applicationQuery.error) && applicationQuery.error.response?.status === 404) {
        return <div className="max-w-60 text-sm text-comfy-secondary">
            <p>Create your profile to proceed with applications.</p>
            <Link href="/student/profile/upsert" className="inline-flex min-h-11 items-center text-comfy-accent underline underline-offset-3">Create profile</Link>
        </div>;
    }

    if (applicationQuery.isError) {
        return (
            <div className="max-w-60 text-sm text-comfy-secondary">
                <p role="alert">We couldn&apos;t verify your application.</p>
                <Button
                    type="button"
                    variant="outline"
                    className="mt-2 min-h-11 bg-comfy-surface text-comfy-ink hover:bg-comfy-raised hover:text-comfy-ink"
                    onClick={() => void applicationQuery.refetch()}
                    disabled={applicationQuery.isFetching}
                >
                    {applicationQuery.isFetching ? "Checking again" : "Try again"}
                </Button>
            </div>
        );
    }

    if (applicationQuery.data) {
        return (
            <div className="max-w-60 text-sm text-comfy-secondary" role="status">
                <p>You&apos;ve already applied. Your application is {formatApplicationStatus(applicationQuery.data.status)}.</p>
                <Link className="-my-2 inline-block min-h-11 py-2 text-comfy-accent underline decoration-1 underline-offset-3 wrap-anywhere hover:text-comfy-accent-hover" href="/student/applications">View my applications</Link>
            </div>
        );
    }

    if (applicationsClosed) {
        return <p className="max-w-60 text-sm text-comfy-secondary">Applications closed</p>;
    }

    return <ApplyButton internshipId={internshipId} onApplied={() => void applicationQuery.refetch()} />;
}

function ApplyButton({ internshipId, onApplied }: { internshipId: string; onApplied: () => void }) {
    const applyMutation = useMutation({
        mutationFn: async () => {
            const response = await internshipService.applyForInternship(internshipId);
            if (!response.success) {
                throw new Error(response.message || "Unable to submit your application.");
            }
            return response;
        },
        onSuccess: onApplied,
    });

    if (applyMutation.isSuccess) {
        return <p className="max-w-60 text-sm text-comfy-secondary" role="status">Application submitted</p>;
    }

    return (
        <div className="max-w-60 text-sm text-comfy-secondary">
            <Button type="button" className="inline-flex h-auto min-h-12 max-w-full translate-none items-center justify-center gap-2 rounded-lg border-0 bg-comfy-accent px-8 py-3 text-center text-base font-semibold whitespace-normal text-white transition-none enabled:hover:bg-comfy-accent-hover enabled:active:bg-comfy-accent-hover hover:bg-comfy-accent-hover" onClick={() => applyMutation.mutate()} disabled={applyMutation.isPending}>
                {applyMutation.isPending ? (
                    <>
                        <LoaderCircle data-icon="inline-start" className="motion-safe:animate-spin" aria-hidden="true" />
                        Submitting application
                    </>
                ) : "Apply"}
            </Button>
            {applyMutation.isError ? <p className="mt-2 text-red-700" role="alert">{getApplyErrorMessage(applyMutation.error)}</p> : null}
        </div>
    );
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="grid grid-cols-1 items-start gap-3 border-comfy-line px-4 py-6 not-first:border-t @min-[34rem]:px-6 @min-[54rem]:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] @min-[54rem]:gap-6 @min-[54rem]:px-8">
            <h2 className="min-w-0 text-xl leading-tight font-semibold tracking-tight text-balance">{title}</h2>
            {children}
        </section>
    );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-sm text-comfy-secondary">{label}</dt>
            <dd>{children}</dd>
        </div>
    );
}

function SkillGroup({ label, skills }: { label: string; skills: string[] }) {
    return (
        <Fact label={label}>
            <ul className="flex list-none flex-wrap gap-1 p-0 [&>li]:flex [&>li]:min-w-0" role="list">
                {skills.map((skill, index) => (
                    <li key={`${skill}-${index}`}><Badge variant="outline" className="inline-block h-auto max-w-full rounded border border-comfy-line bg-comfy-surface px-2 py-1 text-[13px] leading-normal font-normal whitespace-normal text-comfy-secondary wrap-anywhere transition-none">{skill}</Badge></li>
                ))}
            </ul>
        </Fact>
    );
}

function DetailSkeleton() {
    return (
        <div className="[&_[data-slot=skeleton]]:bg-comfy-line motion-reduce:[&_[data-slot=skeleton]]:animate-none" role="status" aria-label="Loading internship details">
            <div className="mb-6 grid grid-cols-1 items-center gap-4 @min-[34rem]:mb-8 @min-[34rem]:grid-cols-[minmax(0,1fr)_auto] @min-[34rem]:gap-6" aria-hidden="true">
                <div className="grid gap-3">
                    <Skeleton className="h-12 w-full max-w-xl" />
                    <Skeleton className="h-5 w-2/3 max-w-64" />
                    <Skeleton className="h-6 w-3/4 max-w-96" />
                </div>
                <Skeleton className="h-12 w-28" />
            </div>
            <div className="grid grid-cols-2 rounded-xl border border-comfy-line bg-comfy-surface @min-[54rem]:grid-cols-4 [&>div]:px-3 [&>div]:py-4 @min-[34rem]:[&>div]:px-6 @min-[34rem]:[&>div]:py-6 @min-[54rem]:[&>div]:px-8 [&>div]:border-comfy-line [&>div:nth-child(even)]:border-l @max-[54rem]:[&>div:nth-child(n+3)]:border-t @min-[54rem]:[&>div+div]:border-l [&_dd]:mt-1 [&_dd]:text-[17px] [&_dd]:font-semibold [&_dd]:tracking-tight [&_dd]:tabular-nums [&_dd]:wrap-break-word @min-[34rem]:[&_dd]:text-xl" aria-hidden="true">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="grid gap-2">
                        <Skeleton className="h-4 w-16 max-w-full" />
                        <Skeleton className="h-6 w-28 max-w-full" />
                    </div>
                ))}
            </div>
            <div className="mt-6 rounded-xl border border-comfy-line bg-comfy-surface" aria-hidden="true">
                {[0, 1, 2].map((row) => (
                    <div key={row} className="grid grid-cols-1 items-start gap-3 border-comfy-line px-4 py-6 not-first:border-t @min-[34rem]:px-6 @min-[54rem]:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] @min-[54rem]:gap-6 @min-[54rem]:px-8">
                        <Skeleton className="h-6 w-40 max-w-full" />
                        <Skeleton className="h-6 w-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

function formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not specified";

    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

function normalizeExternalUrl(value?: string) {
    if (!value) return null;
    return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function getApplyErrorMessage(error: unknown) {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        if (error.response?.status === 401) {
            return "Sign in with a student account to apply for this internship.";
        }
        if (error.response?.status === 403) {
            return "Only student accounts can submit internship applications.";
        }
        if (error.response?.status === 409) {
            return "You have already applied for this internship.";
        }

        return error.response?.data?.message || "Unable to submit your application.";
    }

    if (error instanceof Error && error.message) return error.message;
    return "Unable to submit your application.";
}

function formatApplicationStatus(status: StudentApplicationSummary["status"]) {
    return `currently ${status}`;
}
