"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BriefcaseBusiness, CheckCircle2, FileText, MapPin, Send, Undo2, UserRound, XCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentProfileStore } from "@/src/context/useStudentProfile";
import { applicationService } from "@/src/services/application";
import { studentService } from "@/src/services/studentProfile";
import { calculateProfileStrength } from "@/src/utils/profileStrength";
import { DashboardSkeleton } from "./DashboardSkeleton";

const overview = [
    { label: "All applications", field: "total_applications", status: "", icon: BriefcaseBusiness },
    { label: "Submitted", field: "pending_applications", status: "submitted", icon: Send },
    { label: "Accepted", field: "approved_applications", status: "accepted", icon: CheckCircle2 },
    { label: "Rejected", field: "rejected_applications", status: "rejected", icon: XCircle },
    { label: "Withdrawn", field: "withdrawn_applications", status: "withdrawn", icon: Undo2 },
] as const;

export default function StudentDashboardPage() {
    const { profile, hasLoaded, loading, loadFailed, fetchProfile } = useStudentProfileStore();
    useEffect(() => {
        if (!hasLoaded && !loading) void fetchProfile();
    }, [hasLoaded, loading, fetchProfile]);

    const enabled = hasLoaded && Boolean(profile);
    const stats = useQuery({
        queryKey: ["student-applications", "stats"],
        queryFn: async () => {
            const response = await studentService.getApplicationStats();
            if (!response.success) throw new Error("Unable to load application counts.");
            return response.data;
        },
        enabled,
        staleTime: 30_000,
    });
    const applications = useQuery({
        queryKey: ["student-applications", { page: 1, page_size: 5 }],
        queryFn: async ({ signal }) => {
            const response = await applicationService.listStudentApplications({ page: 1, page_size: 5 }, signal);
            if (!response.success) throw new Error("Unable to load recent applications.");
            return response.data ?? [];
        },
        enabled,
        staleTime: 30_000,
    });
    const resume = useQuery({
        queryKey: ["student-resume"],
        queryFn: async () => {
            const response = await studentService.getResume();
            if (!response.success) throw new Error("Unable to load your CV.");
            return response.data;
        },
        enabled,
        staleTime: 30_000,
    });

    if (!hasLoaded) return <DashboardSkeleton />;

    const profileStrength = resume.isSuccess ? calculateProfileStrength(profile, Boolean(resume.data)) : null;
    const strengthColor = profileStrength === null ? "text-border" : profileStrength >= 80 ? "text-success" : profileStrength >= 50 ? "text-primary" : "text-warning";
    const noProfile = !profile && !loadFailed;
    const decisions = (stats.data?.approved_applications ?? 0) + (stats.data?.rejected_applications ?? 0);
    const nextStep = loadFailed
        ? { title: "Check your profile", description: "Your profile could not be loaded. Retry to see your next step.", href: "/student/profile", action: "Open profile" }
        : noProfile
            ? { title: "Start with your profile", description: "Add your name and education so employers can get to know you.", href: "/student/profile/upsert", action: "Create profile" }
            : resume.isSuccess && !resume.data
                ? { title: "Add your CV", description: "Upload a PDF CV to have it ready for your internship applications.", href: "/student/profile/documents", action: "Upload CV" }
                : decisions > 0
                    ? { title: "Review employer decisions", description: `${stats.data?.approved_applications ?? 0} accepted and ${stats.data?.rejected_applications ?? 0} rejected applications. Open your applications to read recruiter messages.`, href: `/student/applications?status=${stats.data?.approved_applications ? "accepted" : "rejected"}`, action: "Review applications" }
                    : { title: "Find your next opportunity", description: "Explore internships and apply for a role that fits your interests.", href: "/internships", action: "Browse internships" };

    return (
        <div className="student-dashboard jobie-dashboard flex flex-col">
            <header className="dashboard-page-heading flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight"> Dashboard</h1>
                </div>
                <Link href="/internships" className="student-action">Browse internships <ArrowRight aria-hidden="true" className="size-4" /></Link>
            </header>

            {loadFailed && <Alert variant="destructive" className="flex flex-wrap items-center justify-between gap-3">
                <span>Unable to load your profile. Your application information is unavailable.</span>
                <Button variant="outline" disabled={loading} onClick={() => void fetchProfile()}>{loading ? "Retrying…" : "Try again"}</Button>
            </Alert>}

            <section className="dashboard-next-step" aria-labelledby="next-step-heading">
                <span className="dashboard-next-icon"><ArrowRight aria-hidden="true" className="size-5" /></span>
                <div className="min-w-0 flex-1"><h2 id="next-step-heading" className="font-medium">{nextStep.title}</h2><p className="mt-1 text-sm text-text-secondary">{nextStep.description}</p></div>
                <Link href={nextStep.href} className="student-action">{nextStep.action}<ArrowRight aria-hidden="true" className="size-4" /></Link>
            </section>

            <section aria-labelledby="overview-heading">
                <h2 id="overview-heading" className="mb-3 text-lg font-medium">Application overview</h2>
                <ul className="dashboard-metrics">
                    {overview.map(({ label, field, status, icon: Icon }) => (
                        <li key={field} className="dashboard-metric" data-status={status || "all"}>
                            <Link href={status ? `/student/applications?status=${status}` : "/student/applications"} className="dashboard-metric-link">
                                <span className="dashboard-metric-icon"><Icon aria-hidden="true" className="size-6" /></span>
                                <p className="dashboard-metric-label">{label}</p>
                                <div className="text-3xl font-medium tabular-nums">{enabled && stats.isPending ? <Skeleton className="h-9 w-12" /> : noProfile ? 0 : stats.data?.[field] ?? "—"}</div>
                            </Link>
                        </li>
                    ))}
                </ul>
                {stats.isError && <p role="alert" className="mt-3 text-sm text-destructive">Application counts could not be loaded. <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => void stats.refetch()}>Try again</button></p>}
            </section>

            <div className="student-dashboard-grid">
                <section className="student-panel" aria-labelledby="recent-heading">
                    <div className="dashboard-panel-header flex flex-wrap items-center justify-between gap-3 border-b border-border">
                        <div><h2 id="recent-heading" className="text-lg font-medium">Recent applications</h2><p className="mt-1 text-sm text-muted-foreground">Your five most recent applications, newest first.</p></div>
                        <Link href="/student/applications" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline">View all <ArrowRight aria-hidden="true" className="size-4" /></Link>
                    </div>
                    {enabled && applications.isPending ? (
                        <div aria-label="Loading recent applications" aria-busy="true" className="grid gap-5 p-6">{[1, 2, 3].map((row) => <Skeleton key={row} className="h-16 w-full" />)}</div>
                    ) : applications.isError ? (
                        <div className="p-6" role="alert"><p className="mb-3 text-sm text-destructive">Recent applications could not be loaded.</p><Button variant="outline" onClick={() => void applications.refetch()}>Try again</Button></div>
                    ) : loadFailed ? (
                        <p className="p-6 text-sm text-muted-foreground">Retry loading your profile to see your applications.</p>
                    ) : applications.data?.length ? (
                        <ul className="divide-y divide-border">
                            {applications.data.map((application) => (
                                <li key={application.id} className="dashboard-application">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <span className="dashboard-company-icon"><BriefcaseBusiness aria-hidden="true" className="size-5" /></span>
                                        <div className="min-w-0 flex-1 basis-48">
                                            <h3 className="font-medium wrap-break-word">{application.internship ? <Link href={`/internships/${application.internship.id}`} className="hover:text-primary hover:underline">{application.internship.title}</Link> : "Internship unavailable"}</h3>
                                            <p className="mt-1 text-sm text-text-secondary">{application.internship?.organization_name || "Organization unavailable"}</p>
                                            {application.internship?.location && <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><MapPin aria-hidden="true" className="size-3.5" />{application.internship.location}{application.internship.work_mode ? ` · ${application.internship.work_mode}` : ""}</p>}
                                            <p className="mt-2 text-xs text-muted-foreground">Applied {Number.isNaN(Date.parse(application.applied_at)) ? "on an unknown date" : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(application.applied_at))}</p>
                                        </div>
                                        <Badge variant="outline" data-status={application.status} className="dashboard-status h-auto min-h-6 shrink-0 gap-1.5 capitalize">{application.status === "accepted" && <CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />}{application.status}</Badge>
                                    </div>
                                    {application.employer_note && <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm text-text-secondary"><span className="font-medium text-foreground">Recruiter message: </span>{application.employer_note}</p>}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="px-6 py-10">
                            <h3 className="font-medium">Your first application starts here</h3>
                            <p className="mt-2 max-w-md text-sm text-muted-foreground">{noProfile ? "Create your profile, upload your CV, then find an internship that interests you." : "You haven’t applied yet. Browse internships to find a role that suits you."}</p>
                            <Link href={noProfile ? "/student/profile/upsert" : "/internships"} className="student-action mt-5">{noProfile ? "Create profile" : "Find an internship"}</Link>
                        </div>
                    )}
                </section>

                <div className="student-dashboard-support">
                    <section className="student-panel dashboard-profile" aria-labelledby="readiness-heading">
                        <h2 id="readiness-heading" className="text-lg font-medium">Profile and CV</h2>
                        {profile && <div className="dashboard-profile-summary">
                            <div className="relative mx-auto grid size-24 place-items-center">
                                <svg viewBox="0 0 96 96" className={`absolute inset-0 size-full ${strengthColor}`} role="progressbar" aria-label="Profile completeness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={profileStrength ?? undefined} aria-valuetext={profileStrength === null ? resume.isError ? "Unable to check CV" : "Checking profile strength" : `${profileStrength}% complete`}>
                                    <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="4" className="text-border" />
                                    <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="4" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - (profileStrength ?? 0)} strokeLinecap="round" transform="rotate(-90 48 48)" opacity={profileStrength ? 1 : 0} />
                                </svg>
                                <Avatar className="size-20"><AvatarImage src={profile.profile_picture} alt={profile.full_name} className="object-cover" /><AvatarFallback><UserRound className="size-8" /></AvatarFallback></Avatar>
                            </div>
                            <p className="mt-2 mb-3.5 text-sm text-text-secondary" title="Based on personal details, education, online links, a profile photo, and an uploaded CV.">{profileStrength === null ? resume.isError ? "Profile strength unavailable" : "Checking profile strength…" : <><span className="font-medium tabular-nums text-foreground">{profileStrength}%</span> complete</>}</p>
                            <h3 className="font-medium break-words">{profile.full_name}</h3><p className="mt-1 text-sm text-muted-foreground">{profile.degree || "Student"}</p><Link href="/student/profile" className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">View profile <ArrowRight aria-hidden="true" className="ml-2 size-3.5" /></Link>
                        </div>}
                        <ul className="mt-2 divide-y divide-border">
                            <li className="pb-4">
                                <Link href={loadFailed ? "/student/profile" : "/student/profile/upsert"} className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">{profile ? "Update profile" : loadFailed ? "Open profile" : "Create profile"}</Link>
                            </li>
                            <li className="pt-4">
                                <div className="flex items-center gap-2 text-sm font-medium"><FileText aria-hidden="true" className="size-[18px] text-text-secondary" />CV</div>
                                {enabled && resume.isPending ? <Skeleton className="mt-2 h-5 w-36" /> : <p className="mt-2 break-words text-sm text-muted-foreground">{loadFailed ? "Unable to check CV" : noProfile ? "Create your profile first" : resume.isError ? "Unable to check CV" : resume.data?.file_name || "No CV uploaded yet"}</p>}
                                {profile && <Link href="/student/profile/documents" className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">{resume.isError ? "Manage CV" : resume.data ? "Update CV" : "Upload CV"}</Link>}
                            </li>
                        </ul>
                    </section>

                </div>
            </div>
        </div>
    );
}
