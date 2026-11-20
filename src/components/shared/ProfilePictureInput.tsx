"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ProfilePictureInput({ label, value, file, onChange, disabled }: {
    label: string;
    value?: string;
    file: File | null;
    onChange: (file: File | null) => void;
    disabled: boolean;
}) {
    const id = useId();
    const [preview, setPreview] = useState<string>();
    const [error, setError] = useState("");
    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

    function select(event: ChangeEvent<HTMLInputElement>) {
        const selected = event.target.files?.[0];
        event.target.value = "";
        if (!selected) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) || selected.size === 0 || selected.size > 5 * 1024 * 1024) {
            setError("Choose a JPEG, PNG or WebP image of at most 5 MiB.");
            return;
        }
        setError("");
        setPreview(URL.createObjectURL(selected));
        onChange(selected);
    }

    return <Field data-invalid={Boolean(error)} data-disabled={disabled}>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-20 shrink-0">
                <AvatarImage src={file ? preview : value} alt={label} className="object-cover" />
                <AvatarFallback>Photo</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={select} disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`} className="min-h-11" />
                {file && <div className="flex flex-wrap items-center gap-2">
                    <span className="break-all text-sm">{file.name}</span>
                    <Button type="button" variant="ghost" disabled={disabled} onClick={() => { onChange(null); setPreview(undefined); setError(""); }}>Cancel selection</Button>
                </div>}
            </div>
        </div>
        <FieldDescription id={`${id}-help`}>JPEG, PNG or WebP, up to 5 MiB. Save your profile to upload.</FieldDescription>
        {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p>}
    </Field>;
}
