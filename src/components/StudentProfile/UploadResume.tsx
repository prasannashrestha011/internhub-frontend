"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentProfileStore } from "@/src/context/useStudentProfile";
import { studentService } from "@/src/services/studentProfile";

export function UploadResume() {
    const { profile, hasLoaded, loadFailed, loading, fetchProfile } = useStudentProfileStore();
    const client = useQueryClient();
    const query = useQuery({
        queryKey: ["student-resume"],
        queryFn: async () => (await studentService.getResume()).data,
        retry: false,
        enabled: hasLoaded && Boolean(profile),
    });
    const resume = query.data;
    const [busy, setBusy] = useState<"saving" | "deleting" | null>(null);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [deleteOpen, setDeleteOpen] = useState(false);
    const input = useRef<HTMLInputElement>(null);

    async function upload(file: File) {
        if (busy) return;
        setStatus("");
        if (!file.name.toLowerCase().endsWith(".pdf") || file.size > 10 * 1024 * 1024 || file.size === 0) {
            setError("Choose a non-empty PDF file of at most 10 MiB.");
            return;
        }
        setBusy("saving");
        setError("");
        try {
            const response = await studentService.uploadResume(file);
            client.setQueryData(["student-resume"], response.data);
            setStatus(resume ? "Your CV was updated." : "Your CV was uploaded.");
            await client.invalidateQueries({ queryKey: ["student-resume"] });
        } catch (err) {
            setError(axios.isAxiosError(err) ? err.response?.data?.message || "Unable to save your CV. Please try again." : "Unable to save your CV. Please try again.");
        } finally {
            setBusy(null);
        }
    }

    async function remove() {
        if (busy) return;
        setBusy("deleting");
        setError("");
        setStatus("");
        try {
            await studentService.deleteResume();
            await client.cancelQueries({ queryKey: ["student-resume"] });
            client.setQueryData(["student-resume"], null);
            setDeleteOpen(false);
            setStatus("Your CV was deleted.");
        } catch (err) {
            setError(axios.isAxiosError(err) ? err.response?.data?.message || "Unable to delete your CV. Please try again." : "Unable to delete your CV. Please try again.");
            setDeleteOpen(false);
        } finally {
            setBusy(null);
        }
    }

    if (hasLoaded && !profile) {
        return <div className="flex flex-col items-start gap-3">
            {loadFailed ? <>
                <Alert variant="destructive">Unable to load your profile. Please try again.</Alert>
                <Button variant="outline" disabled={loading} onClick={() => void fetchProfile()}>{loading ? "Retrying…" : "Try again"}</Button>
            </> : <>
                <p className="text-sm text-muted-foreground">Create your profile to proceed with your CV.</p>
                <Link href="/student/profile/upsert" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4">Create profile</Link>
            </>}
        </div>;
    }

    if (query.isPending) return <div role="status" aria-label="Loading your CV"><Skeleton className="h-40 w-full" /></div>;
    if (query.isError) {
        const missingProfile = axios.isAxiosError(query.error) && query.error.response?.status === 404;
        return <div className="flex flex-col items-start gap-3">
            <Alert variant="destructive">{missingProfile ? "Create your student profile before uploading a CV." : "Unable to load your CV. Please try again."}</Alert>
            {missingProfile ? <Link href="/student/profile/upsert" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4">Create profile</Link> : <Button variant="outline" className="min-h-11" onClick={() => void query.refetch()} disabled={query.isFetching}>{query.isFetching ? "Retrying…" : "Try again"}</Button>}
        </div>;
    }

    return <div className="flex flex-col gap-6" aria-busy={busy !== null}>
        {error && <Alert variant="destructive">{error}</Alert>}
        {status && <p role="status" className="text-sm">{status}</p>}
        <input id="resume" name="file" ref={input} type="file" accept="application/pdf,.pdf" hidden disabled={busy !== null} onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void upload(file);
        }} />
        <section aria-labelledby="current-cv" className="rounded-xl border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start gap-3">
                <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1 basis-48">
                    <h2 id="current-cv" className="font-semibold">{resume ? "Current CV" : "No CV uploaded yet"}</h2>
                    {resume ? <>
                        <p className="mt-1 break-all text-sm">{resume.file_name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">PDF · {resume.size < 1024 * 1024 ? `${Math.max(1, Math.round(resume.size / 1024))} KiB` : `${(resume.size / (1024 * 1024)).toFixed(1)} MiB`}</p>
                    </> : <p className="mt-1 text-sm text-muted-foreground">Upload your CV to get ready to apply for internships.</p>}
                </div>
                <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
                    <Button type="button" className="min-h-11" aria-describedby="resume-help" onClick={() => input.current?.click()} disabled={busy !== null}><Upload aria-hidden="true" data-icon="inline-start" />{busy === "saving" ? "Uploading…" : resume ? "Replace CV" : "Upload CV"}</Button>
                    {resume?.url && <Button nativeButton={false} variant="outline" className="min-h-11" render={<a href={resume.url} target="_blank" rel="noreferrer" />}>View CV<span className="sr-only"> (opens in a new tab)</span></Button>}
                    {resume && <Dialog open={deleteOpen} onOpenChange={(open) => { if (!busy) setDeleteOpen(open); }}>
                        <DialogTrigger render={<Button variant="destructive" className="min-h-11 bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90" disabled={busy !== null} />}><Trash2 aria-hidden="true" data-icon="inline-start" />Delete CV</DialogTrigger>
                        <DialogContent showCloseButton={!busy}>
                            <DialogHeader>
                                <DialogTitle>Delete your CV?</DialogTitle>
                                <DialogDescription>This removes your current CV from your profile and applications. You will need to upload another CV before applying for internships again.</DialogDescription>
                            </DialogHeader>
                            <p className="break-all text-sm font-medium">{resume.file_name}</p>
                            <DialogFooter>
                                <Button variant="outline" className="min-h-11" onClick={() => setDeleteOpen(false)} disabled={busy !== null}>Cancel</Button>
                                <Button variant="destructive" className="min-h-11 bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90" onClick={() => void remove()} disabled={busy !== null}>{busy === "deleting" ? "Deleting…" : "Delete CV"}</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>}
                </div>
            </div>
            <p id="resume-help" className="mt-4 text-sm text-muted-foreground">PDF only, up to 10 MiB.{resume ? " Your current CV stays available until the replacement uploads successfully." : ""}</p>
            {resume?.url && <iframe
                src={resume.url}
                title={`Preview of ${resume.file_name}`}
                className="mt-5 h-[68vh] min-h-125 w-full bg-surface-muted"
            />}
        </section>
    </div>;
}
