'use client'
import React, { useMemo, useState } from "react";
import { internshipService } from "@/src/services/internship";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  AlertCircle,
  MapPin,
  DollarSign,
  Clock,
  Calendar,
  Eye,
  ArrowRight,
  AlertTriangle,
  GraduationCap,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { PaginationBar } from "../shared/PaginationBar";
import { INTERNSHIP_STATUS, type InternshipStatus } from "@/src/types/internship";

type StatusFilter = "all" | InternshipStatus;

const DEADLINE_SOON_DAYS = 3;

function daysUntil(dateStr: string) {
  const diffMs = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function CompanyInternshipsListPage() {
  const router = useRouter();



  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize] = useState<number>(10);
  const { data: internships, isLoading, error } = useQuery({
    queryKey: ["internships", currentPage, pageSize],
    queryFn: () => internshipService.listMyInternships({ page: currentPage, page_size: pageSize }),
  });


  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");


  const totalInternships = internships?.pagination?.total_size ?? 0;
  const totalPages = internships?.pagination?.total_pages ?? 1;
  console.log("totalPages", totalPages, "currentPage", currentPage, "totalInternships", totalInternships);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const counts = useMemo(() => {
    const initialCounts: Record<InternshipStatus, number> = {
      [INTERNSHIP_STATUS.PRIVATE]: 0,
      [INTERNSHIP_STATUS.PUBLISHED]: 0,
      [INTERNSHIP_STATUS.CLOSED]: 0,
      [INTERNSHIP_STATUS.EXPIRED]: 0,
    };

    if (!internships) return initialCounts;
    return internships.data.reduce(
      (acc, internship) => {
        const s = internship.status;
        acc[s] += 1;
        return acc;
      },
      initialCounts
    );
  }, [internships]);

  const visibleInternships = useMemo(() => {
    if (!internships) return [];
    if (statusFilter === "all") return internships.data;
    return internships.data.filter((i) => i.status === statusFilter);
  }, [internships, statusFilter]);

  return (
    <div className="min-h-screen bg-background pb-16 text-text-primary">
      {/* Sticky Top Header */}
      <header className="recruiter-page !pb-0">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h1 className="workspace-page-title text-foreground">
              Internship openings
            </h1>
            <p className="workspace-body mt-2 max-w-prose text-text-secondary">
              Manage, review, and monitor your active and past internship listings.
            </p>
          </div>

          <Link
            href="/recruiter/internships/create"
            className={cn(buttonVariants({ size: "lg" }), "min-h-11 px-4")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Post an internship
          </Link>
        </div>
      </header>


      {/* Main Content Area */}
      <main className="recruiter-page !pt-6">

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-0 overflow-hidden border-border">
                <div className="p-6 sm:flex sm:items-center sm:justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20 rounded-md bg-primary-subtle" />
                      <Skeleton className="h-6 w-16 rounded-md bg-surface-muted" />
                    </div>
                    <Skeleton className="h-7 w-3/4 sm:w-1/2 bg-surface-muted" />
                    <div className="flex flex-wrap gap-4 pt-2">
                      <Skeleton className="h-4 w-24 bg-surface-muted" />
                      <Skeleton className="h-4 w-32 bg-surface-muted" />
                      <Skeleton className="h-4 w-28 bg-surface-muted" />
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0">
                    <Skeleton className="h-10 w-full sm:w-28 rounded-md bg-surface-muted" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Alert variant="destructive" className="border-error/25 bg-error-subtle text-error-active">
            <AlertCircle className="h-4 w-4 text-error" />
            <AlertTitle className="text-error-active font-semibold">Unable to Load Internships</AlertTitle>
            <AlertDescription className="text-error">{error.message}</AlertDescription>
          </Alert>
        )}

        {/* Empty State (no internships at all) */}
        {!isLoading && !error && internships && internships.data.length === 0 && (
          <Card className="max-w-lg mx-auto text-center bg-surface my-8">
            <CardContent className="pt-12 pb-12 space-y-4">
              <div className="size-12 rounded-lg bg-muted flex items-center justify-center mx-auto text-text-secondary">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="workspace-section-title text-text-primary">No Internship openings Yet</h3>
                <p className="workspace-body mx-auto max-w-sm text-text-muted">
                  Get started by creating your first internship listing to attract top student talent.
                </p>
              </div>
              <Link
                href="/recruiter/internships/create"
                className={cn(buttonVariants(), "mt-6 bg-primary text-primary-foreground hover:bg-primary-hover")}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create First Internship
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Internships List */}
        {!isLoading && !error && internships && internships.data.length > 0 && (
          <div className="space-y-6">

            {/* Stats + Filter Bar */}
            <div className="employer-list-toolbar flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface px-4 py-3 rounded-lg border border-border">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="font-medium text-text-muted">
                  <strong className="text-primary-hover">{totalInternships}</strong> total
                </span>
                <span className="h-4 w-px bg-surface-muted" />
                <span className="font-medium text-success-hover">{counts.published} active</span>
                <span className="font-medium text-text-muted">{counts.private} private</span>
                <span className="font-medium text-text-muted">{counts.closed} closed</span>
              </div>

              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                <SelectTrigger aria-label="Filter by internship status" className="h-11 w-full text-sm sm:w-40">
                  <SelectValue className="capitalize">{statusFilter === "all" ? "All statuses" : statusFilter}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value={INTERNSHIP_STATUS.PUBLISHED}>Published</SelectItem>
                  <SelectItem value={INTERNSHIP_STATUS.PRIVATE}>Private</SelectItem>
                  <SelectItem value={INTERNSHIP_STATUS.CLOSED}>Closed</SelectItem>
                  <SelectItem value={INTERNSHIP_STATUS.EXPIRED}>Expired</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Filtered empty state */}
            {visibleInternships && visibleInternships.length === 0 ? (
              <Card className="text-center border-dashed border-2 border-border bg-surface shadow-none">
                <CardContent className="py-10">
                  <p className="text-sm text-text-muted">
                    No postings match this filter. Try a different status.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="employer-opening-list space-y-4">
                {visibleInternships.map((internship) => {
                  const stipendText = internship.stipend_amount
                    ? `${internship.stipend_currency || 'NPR'} ${internship.stipend_amount.toLocaleString()}${internship.stipend_period ? ` / ${internship.stipend_period}` : ''}`
                    : "Unpaid";

                  const durationText = internship.duration
                    ? `${internship.duration} ${internship.duration_unit || ''}`
                    : "Duration flexible";

                  const isPrivate = internship.status === INTERNSHIP_STATUS.PRIVATE;
                  const isClosed = internship.status === INTERNSHIP_STATUS.CLOSED;
                  const daysLeft = internship.application_deadline ? daysUntil(internship.application_deadline) : null;
                  const isUrgent = !isClosed && !isPrivate && daysLeft !== null && daysLeft >= 0 && daysLeft <= DEADLINE_SOON_DAYS;

                  return (
                    <Card
                      key={internship.id}
                      className={`employer-opening-row group gap-0 overflow-hidden bg-surface py-0 transition-colors ${isPrivate
                        ? "border-dashed border-border-strong"
                        : isUrgent
                          ? "border-warning/40 hover:border-warning/60"
                          : "border-border hover:border-primary/50"
                        }`}
                    >
                      <div className="p-0 sm:flex sm:items-stretch sm:justify-between">
                        {/* Left side info */}
                        <div className="p-5 sm:p-6 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge
                              variant="outline"
                              className={`border-none capitalize font-medium ${isPrivate
                                ? "bg-surface-muted text-text-secondary"
                                : isClosed
                                  ? "bg-error-subtle text-error"
                                  : "bg-primary-subtle text-primary-hover"
                                }`}
                            >
                              {internship.status}
                            </Badge>

                            <Badge variant="outline" className="capitalize bg-surface-hover text-text-secondary border-border">
                              {internship.internship_type}
                            </Badge>

                            {internship.work_mode === "remote" && (
                              <Badge variant="outline" className="gap-1 bg-surface text-text-secondary border-border">
                                Remote
                              </Badge>
                            )}

                            {isUrgent && (
                              <Badge variant="outline" className="gap-1 bg-warning-subtle text-warning-active border-none">
                                <AlertTriangle className="h-3 w-3" />
                                {daysLeft === 0 ? "Closes today" : `${daysLeft}d left`}
                              </Badge>
                            )}
                          </div>

                          <CardTitle className={`workspace-section-title mb-4 break-words transition-colors ${isPrivate ? "text-text-secondary" : "text-text-primary group-hover:text-primary"}`}>
                            {internship.title}
                          </CardTitle>

                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-text-muted">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-text-muted shrink-0" />
                              <span className="truncate max-w-37.5">{internship.location}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <DollarSign className="h-4 w-4 text-text-muted shrink-0" />
                              <span className="truncate">{stipendText}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-text-muted shrink-0" />
                              <span className="truncate">{durationText}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right side actionable area */}
                        <div className={`transition-colors sm:w-48 p-4 sm:p-6 border-t sm:border-t-0 sm:border-l border-border flex flex-wrap sm:flex-col justify-between items-center sm:items-end gap-4 ${isUrgent ? "bg-warning-subtle/60 group-hover:bg-warning-subtle" : "bg-surface-hover group-hover:bg-primary-subtle/50"}`}>

                          {internship.application_deadline ? (
                            <div className="text-right flex items-center sm:items-end flex-row sm:flex-col gap-2 sm:gap-1">
                              <span className="text-xs text-text-muted">Deadline</span>
                              <div className={`flex items-center gap-1.5 text-sm font-semibold ${isUrgent ? "text-warning-active" : "text-text-secondary"}`}>
                                <Calendar className="h-3.5 w-3.5" />
                                {new Date(internship.application_deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </div>
                            </div>
                          ) : (
                            <div className="hidden sm:block text-xs text-text-muted">Open Deadline</div>
                          )}

                          <Button
                            variant="ghost"
                            aria-label={`View ${internship.title}`}
                            className="w-full sm:w-auto h-11 gap-2 bg-surface sm:bg-transparent border border-border sm:border-none text-primary hover:text-primary-hover hover:bg-primary-subtle"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/recruiter/internships/list/${internship.id}`);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                            <span className="sm:hidden">View Internship</span>
                            <ArrowRight className="hidden sm:block h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Pagination Controls */}

            <PaginationBar currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />

          </div>
        )}
      </main>
    </div>
  );
}
