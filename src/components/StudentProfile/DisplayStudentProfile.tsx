"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentProfileStore } from "@/src/context/useStudentProfile";
export default function DisplayStudentProfile() {
    const { profile, loading, hasLoaded, loadFailed, fetchProfile } = useStudentProfileStore();
    useEffect(() => { void fetchProfile(); }, [fetchProfile]);
    return <div className="@container/student-profile min-h-dvh bg-comfy-paper font-sans text-base leading-normal text-comfy-ink wrap-anywhere [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-3 [&_:focus-visible]:outline-comfy-accent selection:bg-comfy-selection">
        <div className="mx-auto max-w-[1648px] px-4 pt-6 pb-6 @[37rem]/student-profile:px-6 @[55rem]/student-profile:max-w-[75rem] @[90rem]/student-profile:px-8 @[90rem]/student-profile:pt-10">
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-[26px] leading-tight font-medium tracking-tight">My profile</h1>
                    <p className="mt-1 text-sm text-comfy-secondary">Your contact details, education, and links.</p>
                </div>
                <div className="flex w-full flex-wrap gap-2 @[37rem]/student-profile:w-auto">
                    <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-comfy-border-control px-4 py-2 text-sm font-medium hover:border-comfy-border-hover hover:bg-comfy-raised active:bg-comfy-line motion-reduce:transition-none" href="/student/dashboard">Dashboard</Link>
                    <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-comfy-border-control px-4 py-2 text-sm font-medium hover:border-comfy-border-hover hover:bg-comfy-raised active:bg-comfy-line motion-reduce:transition-none" href="/student/profile/upsert">{profile ? "Edit profile" : "Create profile"}</Link>
                </div>
            </header>
            {loading || !hasLoaded ? <Skeleton className="h-80 w-full" /> : loadFailed ? <Alert variant="destructive">Unable to load your profile. <Button variant="outline" onClick={() => void fetchProfile()}>Retry</Button>
            </Alert> : !profile ? <p>Create your profile to start applying for internships.</p> : <article className="min-w-0 rounded-xl border border-comfy-line bg-comfy-surface">
                <header className="flex items-start gap-6 p-5 @[37rem]/student-profile:p-6 @[90rem]/student-profile:p-10">
                    <Avatar className="size-16 shrink-0">
                        <AvatarImage src={profile.profile_picture} alt={profile.full_name} className="object-cover" />
                        <AvatarFallback>{profile.full_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <h2 className="text-3xl leading-[1.1] font-medium tracking-[-.04em] @[90rem]/student-profile:text-4xl">{profile.full_name}</h2>
                        <p className="mt-1 text-comfy-secondary">{[profile.degree, profile.college_name].filter(Boolean).join(" · ")}</p>
                    </div>
                </header>
                <div className="px-5 @[37rem]/student-profile:px-6 @[90rem]/student-profile:px-10">
                    <section className="grid grid-cols-1 items-start gap-2 border-comfy-line py-6 not-first:border-t @[68rem]/student-profile:grid-cols-[minmax(120px,1fr)_minmax(0,3fr)] @[68rem]/student-profile:gap-6">
                        <h2 className="font-medium">Contact</h2>
                        <p>{[profile.phone, profile.location].filter(Boolean).join(" · ") || "No contact details added."}</p>
                    </section>
                    <section className="grid grid-cols-1 items-start gap-2 border-comfy-line py-6 not-first:border-t @[68rem]/student-profile:grid-cols-[minmax(120px,1fr)_minmax(0,3fr)] @[68rem]/student-profile:gap-6">
                        <h2 className="font-medium">About</h2>
                        <p className="max-w-[65ch] text-sm leading-[1.65] whitespace-pre-line text-comfy-secondary">{profile.bio || "No bio added."}</p>
                    </section>
                    <section className="grid grid-cols-1 items-start gap-2 border-comfy-line py-6 not-first:border-t @[68rem]/student-profile:grid-cols-[minmax(120px,1fr)_minmax(0,3fr)] @[68rem]/student-profile:gap-6">
                        <h2 className="font-medium">Education</h2>
                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-comfy-line pt-4 @[37rem]/student-profile:grid-cols-3 [&_dt]:text-[13px] [&_dt]:text-comfy-secondary [&_dd]:mt-1 [&_dd]:text-sm [&_dd]:font-medium">{[['College', profile.college_name], ['Degree', profile.degree], ['Major', profile.faculty_or_major], ['Semester', profile.current_semester], ['Graduation year', profile.graduation_year || 'Not added']].map(([label, value]) => <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value || "Not added"}</dd>
                        </div>)}</dl>
                    </section>
                    <section className="grid grid-cols-1 items-start gap-2 border-comfy-line py-6 not-first:border-t @[68rem]/student-profile:grid-cols-[minmax(120px,1fr)_minmax(0,3fr)] @[68rem]/student-profile:gap-6">
                        <h2 className="font-medium">Online links</h2>
                        <ul className="flex flex-wrap gap-4">{[['LinkedIn', profile.linkedin_url], ['GitHub', profile.github_url], ['Portfolio', profile.portfolio_url]].filter(([, url]) => /^https?:\/\//i.test(url)).map(([label, url]) => <li key={label}>
                            <a className="underline" href={url} target="_blank" rel="noreferrer">{label}</a>
                        </li>)}</ul>
                    </section>
                    <section className="grid grid-cols-1 items-start gap-2 border-comfy-line py-6 not-first:border-t @[68rem]/student-profile:grid-cols-[minmax(120px,1fr)_minmax(0,3fr)] @[68rem]/student-profile:gap-6">
                        <h2 className="font-medium">CV</h2>
                        <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-comfy-border-control px-4 py-2 text-sm font-medium hover:border-comfy-border-hover hover:bg-comfy-raised active:bg-comfy-line motion-reduce:transition-none" href="/student/profile/documents">Manage my CV</Link>
                    </section>
                </div>
            </article>}
        </div>
    </div>;
}
