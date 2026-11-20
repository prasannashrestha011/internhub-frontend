"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useStudentProfileStore } from "@/src/context/useStudentProfile";
import type { StudentProfile, UpsertStudentProfileRequest } from "@/src/types/studentProfile";
import { Field, Input, Section, Textarea } from "../Form/common";
import { ProfilePictureInput } from "../shared/ProfilePictureInput";
export function StudentProfileFormContent({ profile }: {
    profile: StudentProfile | null;
}) {
    const saveProfile = useStudentProfileStore(state => state.saveProfile);
    const uploadProfilePicture = useStudentProfileStore(state => state.uploadProfilePicture);
    const [picture, setPicture] = useState<File | null>(null);
    const [form, setForm] = useState<UpsertStudentProfileRequest>(() => ({
        full_name: profile?.full_name ?? "",
        phone: profile?.phone ?? "",
        location: profile?.location ?? "",
        bio: profile?.bio ?? "",
        college_name: profile?.college_name ?? "",
        degree: profile?.degree ?? "",
        faculty_or_major: profile?.faculty_or_major ?? "",
        current_semester: profile?.current_semester ?? "",
        graduation_year: profile?.graduation_year ?? new Date().getFullYear(),
        linkedin_url: profile?.linkedin_url ?? "",
        github_url: profile?.github_url ?? "",
        portfolio_url: profile?.portfolio_url ?? "",
    }));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    function change(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value, type } = event.target;
        setForm(current => ({ ...current, [name]: type === "number" ? Number(value) : value }));
        setSaved(false);
    }
    async function submit(event: FormEvent) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSaved(false);
        try {
            await saveProfile(form);
            if (picture) {
                await uploadProfilePicture(picture);
                setPicture(null);
            }
            setSaved(true);
        }
        catch(err) {
            setError(err instanceof Error ? err.message : "Unable to save profile.");
        }
        finally {
            setSaving(false);
        }
    }
    return <div className="mx-auto w-[calc(100%-32px)] max-w-[114rem] pt-7 pb-10 leading-normal @[50rem]/profile-editor:w-[calc(100%-48px)] @[50rem]/profile-editor:pt-12 @[50rem]/profile-editor:pb-16">
        <header className="pb-4 @[36rem]/profile-editor:pb-6">
            <h1 className="text-4xl leading-[1.08] font-medium tracking-[-.035em] @[50rem]/profile-editor:text-5xl">Student profile</h1>
            <p className="mt-2 text-pretty text-text-secondary">Your contact details, education, and links for employers.</p>
        </header>
        {error && <Alert variant="destructive">{error}</Alert>}
        <form className="min-w-0 rounded-xl border border-border bg-card" onSubmit={submit}>
            <Section id="personal" title="Personal information" description="Tell employers a little about yourself.">
                <FieldGroup className="grid grid-cols-1 gap-4 @[36rem]/profile-editor:grid-cols-2">
                    <div className="col-span-full">
                        <ProfilePictureInput label="Profile picture" value={profile?.profile_picture} file={picture} onChange={file => { setPicture(file); setSaved(false); }} disabled={saving} />
                    </div>
                    <Field label="Full name" htmlFor="full_name" required>
                        <Input name="full_name" value={form.full_name} onChange={change} required maxLength={255} autoComplete="name" />
                    </Field>
                    <Field label="Phone" htmlFor="phone">
                        <Input name="phone" type="tel" value={form.phone} onChange={change} maxLength={50} autoComplete="tel" />
                    </Field>
                    <Field label="Location" htmlFor="location">
                        <Input name="location" value={form.location} onChange={change} maxLength={255} />
                    </Field>
                    <Field label="Bio" htmlFor="bio" className="col-span-full">
                        <Textarea name="bio" value={form.bio} onChange={change} rows={3} maxLength={5000} />
                    </Field>
                </FieldGroup>
            </Section>
            <Section id="education" title="Education" description="Where and what you study.">
                <FieldGroup className="grid grid-cols-1 gap-4 @[36rem]/profile-editor:grid-cols-2">
                    <Field label="College name" htmlFor="college_name">
                        <Input name="college_name" value={form.college_name} onChange={change} maxLength={255} />
                    </Field>
                    <Field label="Degree" htmlFor="degree">
                        <Input name="degree" value={form.degree} onChange={change} placeholder="BCA" maxLength={255} />
                    </Field>
                    <Field label="Major" htmlFor="faculty_or_major">
                        <Input name="faculty_or_major" value={form.faculty_or_major} onChange={change} maxLength={255} />
                    </Field>
                    <Field label="Current semester" htmlFor="current_semester">
                        <Input name="current_semester" value={form.current_semester} onChange={change} maxLength={64} />
                    </Field>
                    <Field label="Graduation year" htmlFor="graduation_year">
                        <Input name="graduation_year" type="number" min={0} max={9999} value={form.graduation_year} onChange={change} />
                    </Field>
                </FieldGroup>
            </Section>
            <Section id="links" title="Online links" description="Share your work if you have it.">
                <FieldGroup className="grid grid-cols-1 gap-4 @[36rem]/profile-editor:grid-cols-2">
                    {([['linkedin_url', 'LinkedIn'], ['github_url', 'GitHub'], ['portfolio_url', 'Portfolio']] as const).map(([name, label]) => <Field key={name} label={label} htmlFor={name}>
                        <Input name={name} type="url" value={form[name]} onChange={change} maxLength={255} placeholder="https://" />
                    </Field>)}
                </FieldGroup>
            </Section>
            <div className="flex flex-wrap items-center gap-3 p-5">
                <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</Button>
                <Link href="/student/profile">View profile</Link>
                {saved && <p role="status">Profile saved.</p>}
            </div>
        </form>
    </div>;
}
