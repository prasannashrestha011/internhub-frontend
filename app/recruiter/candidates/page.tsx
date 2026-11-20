import { requireUser } from "@/src/lib/auth";
import { Suspense } from "react";

import {
    RecruiterApplicationsInbox,
    RecruiterApplicationsInboxSkeleton,
} from "@/src/components/Applications/RecruiterApplicationsInbox";

export default async function Page() {
    await requireUser("employer");

    return (
        <Suspense fallback={<RecruiterApplicationsInboxSkeleton />}>
            <RecruiterApplicationsInbox />
        </Suspense>
    );
}
