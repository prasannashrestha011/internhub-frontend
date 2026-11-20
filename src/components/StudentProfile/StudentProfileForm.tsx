"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentProfileStore } from "@/src/context/useStudentProfile";
import { StudentProfileFormContent } from "./FormContent";

export function StudentProfileForm() {
    const profile = useStudentProfileStore((state) => state.profile);
    const fetchProfile = useStudentProfileStore((state) => state.fetchProfile);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let active = true;
        void fetchProfile().then(() => {
            if (active) setReady(true);
        });
        return () => { active = false; };
    }, [fetchProfile]);

    if (ready) return <StudentProfileFormContent profile={profile} />;

    return (
        <div className="mx-auto w-[calc(100%-32px)] max-w-[114rem] pt-7 pb-10 leading-normal @[50rem]/profile-editor:w-[calc(100%-48px)] @[50rem]/profile-editor:pt-12 @[50rem]/profile-editor:pb-16" aria-busy="true">
            <div className="pb-4 @[36rem]/profile-editor:pb-6 [&_h1]:text-4xl [&_h1]:font-medium [&_h1]:leading-[1.08] [&_h1]:tracking-[-.035em] @[50rem]/profile-editor:[&_h1]:text-5xl [&_p]:mt-2 [&_p]:text-pretty [&_p]:text-text-secondary">
                <Skeleton className="h-12 w-60 max-w-full" />
                <Skeleton className="mt-3 h-5 w-96 max-w-full" />
            </div>
            <div className="sticky top-0 z-10 flex min-h-18 flex-col justify-center gap-1 border-y border-border bg-background py-2 @[36rem]/profile-editor:flex-row @[36rem]/profile-editor:items-center @[36rem]/profile-editor:justify-between @[36rem]/profile-editor:gap-4 @[36rem]/profile-editor:py-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-11 w-64 max-w-full" />
            </div>
            <div className="grid grid-cols-1 items-start gap-4 pt-4 @[50rem]/profile-editor:grid-cols-[224px_minmax(0,1fr)] @[50rem]/profile-editor:gap-8 @[50rem]/profile-editor:pt-6">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-80 w-full" />
            </div>
        </div>
    );
}
