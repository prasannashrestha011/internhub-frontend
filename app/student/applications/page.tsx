import { requireUser } from "@/src/lib/auth";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

import {
    StudentApplicationsList,
    StudentApplicationsSkeleton,
} from "@/src/components/Applications/StudentApplicationsList";

export default async function StudentApplicationsPage() {
    await requireUser("student");

    return (
        <Suspense fallback={<StudentApplicationsPageFallback />}>
            <StudentApplicationsList />
        </Suspense>
    );
}

function StudentApplicationsPageFallback() {
    return (
        <div className="student-dashboard min-h-full pb-14">
            <div className="mb-8 flex flex-col gap-3">
                <Skeleton className="h-9 w-64 max-w-full" />
                <Skeleton className="h-6 w-full max-w-xl" />
            </div>
            <Skeleton className="h-16 rounded-xl" />
            <StudentApplicationsSkeleton />
        </div>
    );
}
