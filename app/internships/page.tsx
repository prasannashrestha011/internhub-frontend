"use client";

import { FormEvent, startTransition, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    MapPin,
    Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { InternshipCard, InternshipCardSkeleton } from "@/src/components/Internships/InternshipCard";
import InternshipDetail from "@/src/components/Internships/InternshipDetail";
import { InternshipFilters } from "@/src/components/Internships/InternshipsFilters";
import { internshipService } from "@/src/services/internship";
import { INTERNSHIP_STATUS, type InternshipSearchQueryParams } from "@/src/types/internship";

const PAGE_SIZE = 6;
const SEARCH_DEBOUNCE_MS = 350;

interface SearchTerms {
    keyword: string;
    location: string;
}

const EMPTY_SEARCH: SearchTerms = { keyword: "", location: "" };

const savedSearchSchema = z.object({
    searchTerms: z.object({ keyword: z.string(), location: z.string() }),
    filters: z.object({
        page: z.number().int().positive().safe(),
        page_size: z.literal(PAGE_SIZE),
        work_mode: z.enum(["onsite", "hybrid", "remote"]).optional(),
        internship_type: z.enum(["paid", "unpaid"]).optional(),
        duration_unit: z.enum(["months", "weeks"]).optional(),
        min_stipend: z.number().int().min(0).max(10000000).optional(),
        eligible_programs: z.string().optional(),
        eligible_semester: z.string().optional(),
    }),
});

export default function InternshipsPage() {
    const queryClient = useQueryClient();
    const [selectedInternshipId, setSelectedInternshipId] = useState<string | null>(null);
    const [searchTerms, setSearchTerms] = useState<SearchTerms>(EMPTY_SEARCH);
    const [debouncedSearchTerms, applySearchTerms] = useDebouncedValue(
        searchTerms,
        searchTerms.keyword || searchTerms.location ? SEARCH_DEBOUNCE_MS : 0
    );
    const [filters, setFilters] = useState<InternshipSearchQueryParams>({
        page: 1,
        page_size: PAGE_SIZE,
    });

    const [searchRestored, setSearchRestored] = useState(false);
    useEffect(() => {
        let saved: z.infer<typeof savedSearchSchema> | undefined;
        try {
            const result = savedSearchSchema.safeParse(JSON.parse(sessionStorage.getItem("internship-search") ?? "null"));
            if (result.success) saved = result.data;
        } catch { /* Browsing still works when session storage is unavailable. */ }
        startTransition(() => {
            if (saved) {
                setSearchTerms(saved.searchTerms);
                applySearchTerms(saved.searchTerms);
                setFilters(saved.filters);
            }
            setSearchRestored(true);
        });
    }, [applySearchTerms]);

    useEffect(() => {
        if (!searchRestored) return;
        try {
            sessionStorage.setItem("internship-search", JSON.stringify({ searchTerms, filters }));
        } catch { /* Search remains usable when browser storage is full or disabled. */ }
    }, [searchRestored, searchTerms, filters]);

    const queryParams = useMemo<InternshipSearchQueryParams>(
        () => ({
            ...filters,
            q: debouncedSearchTerms.keyword || undefined,
            location: debouncedSearchTerms.location || undefined,
            status: INTERNSHIP_STATUS.PUBLISHED,
            exclude_expired: true,
        }),
        [debouncedSearchTerms, filters]
    );

    const {
        data: response,
        error,
        isError,
        isFetching,
        isPending,
        isPlaceholderData,
        refetch,
    } = useQuery({
        queryKey: ["internships", "search", queryParams],
        queryFn: async ({ signal }) => {
            const result = await internshipService.searchInternship(queryParams, signal);
            if (!result.success) {
                throw new Error(result.message || "Couldn't load internships.");
            }
            return result;
        },
        enabled: searchRestored,
        placeholderData: keepPreviousData,
        retry: 1,
        staleTime: 30_000,
    });

    const internships = response?.data ?? [];
    const selectedInternship = internships.find((internship) => internship.id === selectedInternshipId);
    const selectInternship = (id: string) => {
        setSelectedInternshipId(id);
        if (window.matchMedia("(max-width: 899px)").matches) {
            requestAnimationFrame(() => document.getElementById("internship-details")?.scrollIntoView({ block: "start" }));
        }
    };
    const total = response?.pagination?.total_size ?? internships.length;
    const page = queryParams.page ?? 1;
    const pageSize = queryParams.page_size ?? PAGE_SIZE;
    const totalPages = Math.max(
        1,
        response?.pagination?.total_pages ?? Math.ceil(total / pageSize)
    );
    const resultStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const resultEnd = Math.min(page * pageSize, total);
    const errorMessage =
        error instanceof Error && error.message
            ? error.message
            : "Couldn't load internships. Check your connection and try again.";

    const updateSearchTerm = (field: keyof SearchTerms, value: string) => {
        setSearchTerms((current) => ({ ...current, [field]: value }));
        setFilters((current) =>
            current.page === 1 ? current : { ...current, page: 1 }
        );
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFilters((current) =>
            current.page === 1 ? current : { ...current, page: 1 }
        );
        applySearchTerms(searchTerms);
        void queryClient.invalidateQueries({
            queryKey: [
                "internships",
                "search",
                {
                    ...queryParams,
                    page: 1,
                    q: searchTerms.keyword || undefined,
                    location: searchTerms.location || undefined,
                },
            ],
            exact: true,
        });
    };

    const resetDiscovery = () => {
        setSearchTerms(EMPTY_SEARCH);
        applySearchTerms(EMPTY_SEARCH);
        setFilters({ page: 1, page_size: PAGE_SIZE });
    };

    const firstVisiblePage = Math.max(1, Math.min(page - 1, totalPages - 2));
    const pageNumbers = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => firstVisiblePage + index);

    return (
        <div className="min-h-screen bg-comfy-paper font-sans text-sm leading-normal text-comfy-ink antialiased tabular-nums [color-scheme:light] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-comfy-accent selection:bg-comfy-selection">
            <a className="absolute -top-20 left-6 z-5 rounded-lg bg-comfy-surface px-4 py-3 focus:top-3" href="#results">Skip to internships</a>

            <main className="mx-auto w-[calc(100%-40px)] max-w-[1344px] min-[680px]:w-[calc(100%-64px)] min-[1100px]:w-[calc(100%-96px)] min-[1600px]:max-w-[1600px]">
                <section className="flex justify-end border-b border-comfy-line py-3" aria-labelledby="page-title">
                    <h1 id="page-title" className="sr-only">Search internships</h1>
                    <form className="ml-auto grid w-full max-w-[520px] grid-cols-1 items-center gap-2 min-[680px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]" onSubmit={handleSearch} role="search" aria-label="Search internships">
                        <div className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-comfy-border-control bg-comfy-surface px-3 py-1">
                            <Search className="size-[18px] shrink-0 stroke-[1.5]" aria-hidden="true" />
                            <span className="min-w-0 flex-1">
                                <label className="sr-only" htmlFor="keyword">Role or skill</label>
                                <Input
                                    className="block h-7 w-full min-w-0 rounded border-0 bg-transparent p-0 text-sm shadow-none placeholder:text-comfy-muted focus-visible:outline-offset-2 focus-visible:ring-0"
                                    id="keyword"
                                    type="search"
                                    placeholder="Job title, skill, or keyword"
                                    autoComplete="off"
                                    value={searchTerms.keyword}
                                    onChange={(event) => updateSearchTerm("keyword", event.target.value)}
                                />
                            </span>
                        </div>
                        <div className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-comfy-border-control bg-comfy-surface px-3 py-1">
                            <MapPin className="size-[18px] shrink-0 stroke-[1.5]" aria-hidden="true" />
                            <span className="min-w-0 flex-1">
                                <label className="sr-only" htmlFor="location">Location</label>
                                <Input
                                    className="block h-7 w-full min-w-0 rounded border-0 bg-transparent p-0 text-sm shadow-none placeholder:text-comfy-muted focus-visible:outline-offset-2 focus-visible:ring-0"
                                    id="location"
                                    type="search"
                                    placeholder="City or remote"
                                    autoComplete="off"
                                    value={searchTerms.location}
                                    onChange={(event) => updateSearchTerm("location", event.target.value)}
                                />
                            </span>
                        </div>
                        <Button type="submit" className="h-auto min-h-11 gap-2 rounded-lg border border-comfy-accent bg-comfy-accent px-4 py-2 text-sm text-white hover:border-comfy-accent-hover hover:bg-comfy-accent-hover motion-reduce:transition-none">
                            <Search data-icon="inline-start" aria-hidden="true" />
                            Search
                        </Button>
                    </form>
                </section>

                <div className={cn("grid items-start gap-6 pt-6 pb-8 min-[900px]:grid-cols-[224px_minmax(0,1fr)]", selectedInternship && "min-[900px]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] min-[1100px]:grid-cols-[224px_minmax(280px,0.85fr)_minmax(0,1.15fr)]")}>
                    <div className={cn("min-w-0", selectedInternship && "min-[900px]:col-span-2 min-[1100px]:col-span-1")}>
                        <InternshipFilters filters={filters} onChange={setFilters} />
                    </div>
                    <section className="min-w-0" id="results" aria-labelledby="results-title" tabIndex={-1}>
                        <div className="mb-5 flex flex-col items-start gap-1">
                            <h2 className="text-[22px] leading-8 font-medium min-[680px]:text-2xl" id="results-title">Latest opportunities</h2>
                            <div className="flex flex-wrap items-center gap-2 min-[680px]:gap-4">
                                {isFetching && !isPending && (
                                    <span className="text-[13px] text-comfy-muted inline-flex items-center gap-2" role="status">
                                        <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                                        Updating results
                                    </span>
                                )}
                                <p className="text-[13px] text-comfy-muted" role="status" aria-live="polite">
                                    {isPending ? "Finding opportunities…" : isError ? "Unable to load opportunities"
                                        : `Showing ${resultStart}–${resultEnd} of ${total} opportunities`}
                                </p>
                            </div>
                        </div>

                        <div aria-busy={isFetching}>
                            {isPending && (
                                <div className="grid grid-cols-1 gap-4">
                                    {Array.from({ length: PAGE_SIZE }).map((_, index) => <InternshipCardSkeleton key={index} />)}
                                </div>
                            )}
                            {!isPending && isError && (
                                <div className="rounded-xl border border-comfy-line bg-comfy-surface px-6 py-16 text-center [&_h3]:text-2xl [&_h3]:font-medium [&_p]:mt-2 [&_p]:text-comfy-secondary [&_button]:mt-6" role="alert">
                                    <AlertCircle className="mx-auto mb-4 size-6" aria-hidden="true" />
                                    <h3>We couldn&apos;t load the opportunities</h3>
                                    <p>{errorMessage}</p>
                                    <Button variant="outline" className="inline-flex h-auto min-h-11 items-center justify-center gap-2 rounded-lg border border-comfy-line bg-comfy-surface px-4 py-2 text-[13px] font-medium whitespace-nowrap text-comfy-ink hover:border-comfy-border-hover hover:bg-comfy-raised motion-reduce:transition-none" onClick={() => void refetch()}>Try again</Button>
                                </div>
                            )}
                            {!isPending && !isError && internships.length === 0 && (
                                <div className="rounded-xl border border-comfy-line bg-comfy-surface px-6 py-16 text-center [&_h3]:text-2xl [&_h3]:font-medium [&_p]:mt-2 [&_p]:text-comfy-secondary [&_button]:mt-6">
                                    <h3>No internships match yet</h3>
                                    <p>Try another role or location, or clear your filters</p>
                                    <Button variant="outline" className="inline-flex h-auto min-h-11 items-center justify-center gap-2 rounded-lg border border-comfy-line bg-comfy-surface px-4 py-2 text-[13px] font-medium whitespace-nowrap text-comfy-ink hover:border-comfy-border-hover hover:bg-comfy-raised motion-reduce:transition-none" onClick={resetDiscovery}>Clear search and filters</Button>
                                </div>
                            )}
                            {!isPending && !isError && internships.length > 0 && (
                                <div className="grid grid-cols-1 gap-4">
                                    {internships.map((internship) => <InternshipCard key={internship.id} internship={internship} selected={selectedInternship?.id === internship.id} onSelect={selectInternship} />)}
                                </div>
                            )}
                        </div>

                        {!isPending && !isError && internships.length > 0 && (
                            <nav className="mt-6 flex flex-wrap items-center justify-between gap-4 pb-8 min-[680px]:mt-8 min-[680px]:pb-10" aria-label="Internship results pagination">
                                <p className="text-[13px] text-comfy-muted">Page {page} of {totalPages}</p>
                                <div className="flex gap-2">
                                    <Button variant="outline" className="grid size-10 min-w-10 place-items-center rounded-lg border border-comfy-line bg-comfy-surface p-2 text-[13px] text-comfy-ink enabled:hover:border-comfy-border-hover enabled:hover:bg-comfy-raised aria-[current=page]:border-comfy-ink aria-[current=page]:bg-comfy-ink aria-[current=page]:text-white disabled:cursor-default disabled:text-comfy-muted disabled:opacity-45" aria-label="Previous page"
                                        disabled={page <= 1 || isPlaceholderData}
                                        onClick={() => setFilters((current) => ({ ...current, page: page - 1 }))}>
                                        <ChevronLeft aria-hidden="true" />
                                    </Button>
                                    {pageNumbers.map((number) => (
                                        <Button key={number} variant="outline" className="grid size-10 min-w-10 place-items-center rounded-lg border border-comfy-line bg-comfy-surface p-2 text-[13px] text-comfy-ink enabled:hover:border-comfy-border-hover enabled:hover:bg-comfy-raised aria-[current=page]:border-comfy-ink aria-[current=page]:bg-comfy-ink aria-[current=page]:text-white disabled:cursor-default disabled:text-comfy-muted disabled:opacity-45"
                                            aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined}
                                            disabled={isPlaceholderData}
                                            onClick={() => setFilters((current) => ({ ...current, page: number }))}>
                                            {number}
                                        </Button>
                                    ))}
                                    <Button variant="outline" className="grid size-10 min-w-10 place-items-center rounded-lg border border-comfy-line bg-comfy-surface p-2 text-[13px] text-comfy-ink enabled:hover:border-comfy-border-hover enabled:hover:bg-comfy-raised aria-[current=page]:border-comfy-ink aria-[current=page]:bg-comfy-ink aria-[current=page]:text-white disabled:cursor-default disabled:text-comfy-muted disabled:opacity-45" aria-label="Next page"
                                        disabled={page >= totalPages || isPlaceholderData}
                                        onClick={() => setFilters((current) => ({ ...current, page: page + 1 }))}>
                                        <ChevronRight aria-hidden="true" />
                                    </Button>
                                </div>
                            </nav>
                        )}
                    </section>
                    {selectedInternship && (
                        <aside id="internship-details" aria-label="Internship details" tabIndex={0}
                            className="min-h-0 min-w-0 scroll-mt-24 overflow-hidden rounded-xl border border-comfy-line bg-comfy-paper min-[900px]:sticky min-[900px]:top-24 min-[900px]:max-h-[calc(100dvh-11.5rem)] min-[900px]:overflow-y-auto min-[900px]:overscroll-contain">
                            <InternshipDetail key={selectedInternship.id} id={selectedInternship.id} embedded />
                        </aside>
                    )}
                </div>

                <footer className="flex flex-col flex-wrap justify-between gap-x-6 gap-y-2 border-t border-comfy-line pt-5 pb-6 text-[11px] text-comfy-muted min-[680px]:flex-row min-[680px]:pb-7 [&_a:hover]:underline [&_a:hover]:underline-offset-4">
                    <p>Student Portal <span aria-hidden="true">/</span> Internship explorer</p>
                    <p className="text-left min-[680px]:text-right">Design <span aria-hidden="true">/</span> Unslop by <a href="https://heydamir.design/unslop" target="_blank" rel="noopener noreferrer">@heydamir</a></p>
                </footer>
            </main>
        </div>
    );
}

function useDebouncedValue<T>(value: T, delay: number) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timeout = window.setTimeout(() => setDebouncedValue(value), delay);
        return () => window.clearTimeout(timeout);
    }, [delay, value]);

    return [debouncedValue, setDebouncedValue] as const;
}
