"use client";

import { type FormEvent } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { InternshipSearchQueryParams, WorkMode, InternshipType, DurationUnit } from "../../types/internship";

interface InternshipFiltersProps {
    filters: InternshipSearchQueryParams;
    onChange: (filters: InternshipSearchQueryParams) => void;
}

const WORK_MODES = [
    { value: "onsite", label: "Onsite" },
    { value: "hybrid", label: "Hybrid" },
    { value: "remote", label: "Remote" },
];
const TYPES = [{ value: "paid", label: "Paid" }, { value: "unpaid", label: "Unpaid" }];
const DURATIONS = [{ value: "months", label: "Months" }, { value: "weeks", label: "Weeks" }];

export function InternshipFilters({ filters, onChange }: InternshipFiltersProps) {
    const set = (patch: Partial<InternshipSearchQueryParams>) => onChange({ ...filters, ...patch, page: 1 });
    const advancedCount = [filters.min_stipend != null, filters.duration_unit, filters.eligible_semester, filters.eligible_programs].filter(Boolean).length;
    const activeCount = advancedCount + [filters.work_mode, filters.internship_type].filter(Boolean).length;

    const applyAdvancedFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const stipend = data.get("min_stipend") as string;
        set({
            min_stipend: stipend ? Number(stipend) : undefined,
            eligible_programs: (data.get("eligible_programs") as string).trim() || undefined,
            eligible_semester: (data.get("eligible_semester") as string).trim() || undefined,
        });
    };

    return (
        <aside className="min-w-0 self-start rounded-xl border border-comfy-line bg-comfy-surface" aria-labelledby="filters-title">
            <div className="flex min-h-16 items-center justify-between gap-2 border-b border-comfy-line px-5 py-3">
                <h2 id="filters-title" className="flex items-center gap-2 text-sm font-medium">
                    <SlidersHorizontal className="size-4 stroke-[1.5]" aria-hidden="true" />Filters
                </h2>
                <Button variant="ghost" size="sm" disabled={activeCount === 0} className="min-h-9 px-2 text-xs text-comfy-secondary hover:bg-comfy-raised hover:text-comfy-accent" onClick={() => onChange({ page: 1, page_size: filters.page_size })}>Clear all</Button>
            </div>
            <form key={JSON.stringify([filters.min_stipend, filters.eligible_programs, filters.eligible_semester])}
                onSubmit={applyAdvancedFilters} aria-label="Refine your search"
                className="[&_details]:border-b [&_details]:border-comfy-line [&_details]:px-5 [&_summary]:flex [&_summary]:min-h-13 [&_summary]:cursor-pointer [&_summary]:list-none [&_summary]:items-center [&_summary]:justify-between [&_summary]:gap-2 [&_summary]:text-[13px] [&_summary]:font-medium [&_summary]:hover:text-comfy-accent [&_summary::-webkit-details-marker]:hidden [&_summary_svg]:size-4 [&_summary_svg]:shrink-0 [&_summary_svg]:text-comfy-secondary [&_details[open]>summary_svg]:rotate-180">
                <details open>
                    <summary>Work mode<ChevronDown aria-hidden="true" /></summary>
                    <div className="pb-5">
                        <FilterCheckboxes label="Work mode" value={filters.work_mode} options={WORK_MODES}
                            onChange={(value) => set({ work_mode: value as WorkMode | undefined })} />
                    </div>
                </details>
                <details open>
                    <summary>Internship type<ChevronDown aria-hidden="true" /></summary>
                    <div className="pb-5">
                        <FilterCheckboxes label="Internship type" value={filters.internship_type} options={TYPES}
                            onChange={(value) => set({ internship_type: value as InternshipType | undefined })} />
                    </div>
                </details>
                <details open>
                    <summary>Stipend<ChevronDown aria-hidden="true" /></summary>
                    <Field className="pb-5">
                        <FieldLabel className="text-xs font-normal text-comfy-secondary" htmlFor="min-stipend">Minimum stipend (NPR)</FieldLabel>
                        <Input className="h-10 border-comfy-border-control bg-comfy-surface text-[13px] placeholder:text-comfy-muted" id="min-stipend" name="min_stipend" type="number" min="0" max="10000000" step="1"
                            placeholder="Any amount" defaultValue={filters.min_stipend ?? ""} />
                    </Field>
                </details>
                <details open>
                    <summary>Duration<ChevronDown aria-hidden="true" /></summary>
                    <div className="pb-5">
                        <FilterCheckboxes label="Duration" value={filters.duration_unit} options={DURATIONS}
                            onChange={(value) => set({ duration_unit: value as DurationUnit | undefined })} />
                    </div>
                </details>
                <details open={Boolean(filters.eligible_programs || filters.eligible_semester)}>
                    <summary>Eligibility<ChevronDown aria-hidden="true" /></summary>
                    <FieldGroup className="gap-4 pb-5">
                        <Field>
                            <FieldLabel className="text-xs font-normal text-comfy-secondary" htmlFor="eligible-program">Eligible program</FieldLabel>
                            <Input className="h-10 border-comfy-border-control bg-comfy-surface text-[13px] placeholder:text-comfy-muted" id="eligible-program" name="eligible_programs" placeholder="For example, BCA" defaultValue={filters.eligible_programs ?? ""} />
                        </Field>
                        <Field>
                            <FieldLabel className="text-xs font-normal text-comfy-secondary" htmlFor="eligible-semester">Eligible semester</FieldLabel>
                            <Input className="h-10 border-comfy-border-control bg-comfy-surface text-[13px] placeholder:text-comfy-muted" id="eligible-semester" name="eligible_semester" placeholder="For example, 6" defaultValue={filters.eligible_semester ?? ""} />
                        </Field>
                    </FieldGroup>
                </details>
                <div className="p-5">
                    <Button type="submit" className="min-h-10 w-full border-comfy-accent bg-comfy-accent text-[13px] text-white hover:bg-comfy-accent-hover">Apply filters</Button>
                </div>
            </form>
        </aside>
    );
}

function FilterCheckboxes({ label, value, options, onChange }: {
    label: string;
    value?: string;
    options: { value: string; label: string }[];
    onChange: (value: string | undefined) => void;
}) {
    return (
        <FieldSet className="gap-1">
            <FieldLegend className="sr-only">{label}</FieldLegend>
            {options.map((option) => (
                <FieldLabel key={option.value} className="min-h-8 w-full cursor-pointer items-center gap-2.5 text-[13px] font-normal text-comfy-secondary hover:text-comfy-ink">
                    <input type="checkbox" className="size-4 shrink-0 cursor-pointer accent-comfy-accent"
                        checked={value === option.value}
                        onChange={(event) => onChange(event.target.checked ? option.value : undefined)} />
                    {option.label}
                </FieldLabel>
            ))}
        </FieldSet>
    );
}
