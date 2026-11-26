

import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
    return (
        <div className="student-dashboard jobie-dashboard flex flex-col [&_[data-slot=skeleton]]:motion-reduce:animate-none" aria-busy="true" aria-label="Loading dashboard">
            <div className="student-dashboard-heading">
                <div className="grid w-full gap-2">
                    <Skeleton className="h-10 w-full max-w-86" />
                    <Skeleton className="h-5 w-full max-w-lg" />
                </div>
                <Skeleton className="h-11 w-32 shrink-0" />
            </div>
            <Skeleton className="h-24 w-full" />
            <div className="dashboard-metrics">
                {[1, 2, 3, 4, 5].map((item) => (
                    <div key={item} className="student-panel grid gap-3 p-5">
                        <Skeleton className="h-5 w-24 max-w-full" />
                        <Skeleton className="h-9 w-12" />
                    </div>
                ))}
            </div>
            <div className="student-dashboard-grid">
                <div className="student-panel">
                    <div className="grid gap-2 p-4 sm:p-6">
                        <Skeleton className="h-6 w-40" />
                        <Skeleton className="h-4 w-full max-w-xs" />
                    </div>
                    <div className="grid gap-3 border-y border-border p-4 sm:p-6">
                        <Skeleton className="h-7 w-48" />
                        <Skeleton className="h-5 w-full max-w-md" />
                        <Skeleton className="h-11 w-40" />
                    </div>
                    <div className="divide-y divide-border px-4 sm:px-6">
                        {[1, 2, 3, 4].map((row) => (
                            <div key={row} className="flex h-14 items-center justify-between gap-3">
                                <Skeleton className="h-4 w-36" />
                                <Skeleton className="h-6 w-5" />
                            </div>
                        ))}
                    </div>
                </div>
                <div className="student-dashboard-support">
                    <div className="student-panel grid gap-4 p-4 sm:p-6">
                        <Skeleton className="h-6 w-36" />
                        <Skeleton className="h-1.5 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="student-panel grid gap-4 p-4 sm:p-6">
                        <Skeleton className="h-6 w-28" />
                        <Skeleton className="h-18 w-full" />
                        <Skeleton className="h-6 w-44" />
                        <Skeleton className="h-28 w-full" />
                    </div>
                </div>
            </div>
        </div>
    );
}
