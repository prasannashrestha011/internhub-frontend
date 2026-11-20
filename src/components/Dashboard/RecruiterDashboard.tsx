"use client";
import Link from "next/link";
import { useRecruiterProfileStore } from "@/src/context/useRecruiterProfile";
import QuickAction from "./QuickAction";
import HeaderBanner from "./HeaderBanner";
import RecentJobPostingPreview from "./RecentInternshipsPostingPreview";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
export default function RecruiterSystemDashboard() {
    const profile = useRecruiterProfileStore(state => state.profile);
    return <div className="recruiter-page employer-dashboard flex flex-col gap-8">
        <HeaderBanner />
        {profile ? <div className="employer-approval flex flex-wrap items-center gap-3 text-sm text-text-secondary">
            <span>{profile.organization_name}</span><span aria-hidden="true" className="text-border-strong">/</span>
            <span>Employer approval</span><Badge variant="outline" className="capitalize">{profile.verification_status}</Badge>
            {profile.verification_status !== "approved" && <p className="w-full">You can save drafts while waiting for admin approval.</p>}
        </div> : <Alert><AlertTitle>Set up your company profile</AlertTitle><AlertDescription><p><Link className="text-primary underline underline-offset-4" href="/recruiter/profile">Create your company profile</Link> before posting an internship.</p></AlertDescription></Alert>}
        <div className="employer-dashboard-grid grid min-w-0 items-start gap-6 min-[78rem]:grid-cols-[minmax(0,1fr)_300px]">
            <RecentJobPostingPreview />
            <QuickAction />
        </div>
    </div>;
}
