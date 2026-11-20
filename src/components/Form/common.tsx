import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { Field as FormField, FieldLabel } from "@/components/ui/field";
import { Input as FormInput } from "@/components/ui/input";
import { Textarea as FormTextarea } from "@/components/ui/textarea";

export function Section({ id, title, description, children }: {
    id: string;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section className="grid scroll-mt-22 grid-cols-1 items-start gap-4 border-border px-4 py-6 not-first:border-t @[36rem]/profile-editor:px-7 @[36rem]/profile-editor:py-8 @[62rem]/profile-editor:grid-cols-[12rem_minmax(0,1fr)] @[62rem]/profile-editor:gap-7" id={id} aria-labelledby={`${id}-title`} tabIndex={-1}>
            <div>
                <h2 className="text-[21px] leading-tight font-medium tracking-tight" id={`${id}-title`}>{title}</h2>
                <p className="mt-2 text-sm text-text-secondary">{description}</p>
            </div>
            {children}
        </section>
    );
}

export function Field({ label, htmlFor, required, optional, children, className }: {
    label: string;
    htmlFor: string;
    required?: boolean;
    optional?: boolean;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <FormField className={cn("min-w-0 gap-1", className)}>
            <FieldLabel className="text-sm leading-normal [&_span]:text-xs [&_span]:font-normal [&_span]:text-muted-foreground" htmlFor={htmlFor}>
                {label}
                {required && <span aria-hidden="true">Required</span>}
                {optional && <span>Optional</span>}
            </FieldLabel>
            {children}
        </FormField>
    );
}

export function Input({ className, ...props }: React.ComponentProps<typeof FormInput>) {
    return <FormInput id={props.name} className={cn("min-h-11 rounded-lg border-[#858d84] bg-card px-3 py-2 text-base md:text-base focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary focus-visible:ring-0 user-invalid:border-[#a33131]", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<typeof FormTextarea>) {
    return <FormTextarea id={props.name} className={cn("min-h-28 resize-y rounded-lg border-[#858d84] bg-card px-3 py-2 text-base md:text-base field-sizing-fixed focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary focus-visible:ring-0 user-invalid:border-[#a33131]", className)} {...props} />;
}

export function Select(props: React.ComponentProps<"select">) {
    return (
        <div data-form-select>
            <select id={props.name} {...props} />
            <ChevronDown aria-hidden="true" />
        </div>
    );
}
