"use client";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { EmployerProfileCard } from "@/src/components/RecruiterProfile/ProfileCard";
import { EmployerProfileForm } from "@/src/components/RecruiterProfile/ProfileForm";
import { useRecruiterProfileStore } from "@/src/context/useRecruiterProfile";
import type { UpsertRecruiterProfileRequest } from "@/src/types/recruiterProfile";
export default function RecruiterProfilePage() {
    const { profile, loading, error, saveProfile, updateLogo } = useRecruiterProfileStore();
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    async function save(payload: UpsertRecruiterProfileRequest) {
        setSaving(true);
        try {
            const { organization_logo, ...details } = payload;
            await saveProfile(details);
            if(organization_logo)
                await updateLogo(organization_logo);
            setEditing(false);
        }
        finally {
            setSaving(false);
        }
    }
    return <div className="recruiter-page flex flex-col gap-6">
        <header>
            <h1 className="workspace-page-title">Company profile</h1>
            {!loading && !profile && <p className="mt-2 text-sm text-muted-foreground">Add your company details to start publishing internships.</p>}
        </header>
        {error && <Alert variant="destructive">{error}</Alert>}
        {loading ? <Skeleton className="h-64 w-full" /> : editing || !profile ? <EmployerProfileForm initialData={profile} onSubmit={save} onCancel={profile ? () => setEditing(false) : undefined} isSubmitting={saving} /> : <EmployerProfileCard profile={profile} onEdit={() => setEditing(true)} />}
    </div>;
}
