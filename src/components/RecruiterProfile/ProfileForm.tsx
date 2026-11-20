'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ProfilePictureInput } from '../shared/ProfilePictureInput';
import { EmployerProfile, UpsertEmployerProfileRequest } from '@/src/types/recruiterProfile';

interface Props {
    initialData?: EmployerProfile | null;
    onSubmit: (payload: UpsertEmployerProfileRequest) => Promise<void>;
    onCancel?: () => void;
    isSubmitting: boolean;
}

const ORG_SIZE_OPTIONS = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

export const EmployerProfileForm: React.FC<Props> = ({
    initialData,
    onSubmit,
    onCancel,
    isSubmitting,
}) => {
    const [designation, setDesignation] = useState(initialData?.designation || '');
    const [organizationName, setOrganizationName] = useState(initialData?.organization_name || '');
    const [organizationWebsite, setOrganizationWebsite] = useState(initialData?.organization_website || '');
    const [organizationAddress, setOrganizationAddress] = useState(initialData?.organization_address || '');
    const [industry, setIndustry] = useState(initialData?.industry || '');
    const [organizationSize, setOrganizationSize] = useState(initialData?.organization_size || '');
    const [organizationAbout, setOrganizationAbout] = useState(initialData?.organization_about || '');

    const [logoFile, setLogoFile] = useState<File | null>(null);

    const [formError, setFormError] = useState<string | null>(null);
    const handleSubmit = async (e: React.ChangeEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null);

        if (!organizationName.trim()) {
            setFormError('Please enter an organization name.');
            return;
        }

        const payload: UpsertEmployerProfileRequest = {
            designation: designation.trim() || undefined,
            organization_name: organizationName.trim(),
            organization_website: organizationWebsite.trim() || undefined,
            organization_address: organizationAddress.trim() || undefined,
            industry: industry.trim() || undefined,
            organization_size: organizationSize || undefined,
            organization_about: organizationAbout.trim() || undefined,
            organization_logo: logoFile ?? undefined,
        };

        try {
            await onSubmit(payload);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setFormError(err?.response?.data?.message || err?.message || 'Failed to save profile.');
        }
    };

    const inputClass =
        'min-h-11 w-full rounded-lg border border-input bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted shadow-none transition-colors focus:border-primary focus:outline-none';
    const labelClass = 'mb-2 block text-sm font-medium text-text-secondary';

    return (
        <form
            onSubmit={handleSubmit}
            className="employer-profile-form flex w-full flex-col gap-6 rounded-xl border border-border bg-surface p-6 sm:p-8"
        >
            {/* Header */}
            <div className="border-b border-border pb-5">
                <h2 className="workspace-section-title text-text-primary">
                    {initialData ? 'Edit company details' : 'Company details'}
                </h2>
            </div>

            {/* Error Alert */}
            {formError && (
                <div role="alert" className="flex items-center gap-3 rounded-lg border border-error/25 bg-error-subtle/70 p-4 text-sm font-medium text-error-active">
                    <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-error" viewBox="0 0 20 20" fill="currentColor">
                        <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                            clipRule="evenodd"
                        />
                    </svg>
                    <span>{formError}</span>
                </div>
            )}

            {/* Personal role */}
            <div>
                <label htmlFor="designation" className={labelClass}>Job title</label>
                <Input
                    type="text"
                    id="designation"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Lead Technical Recruiter, HR Manager"
                    className={inputClass}
                />
            </div>

            {/* Organization Section */}
            <div className="flex flex-col gap-5 border-t border-border pt-6">
                <h3 className="workspace-section-title">Organization information</h3>

                <ProfilePictureInput label="Organization logo" value={initialData?.organization_logo} file={logoFile} onChange={setLogoFile} disabled={isSubmitting} />

                {/* Name */}
                <div>
                    <label htmlFor="organization-name" className={labelClass}>
                        Organization name <span className="text-primary">*</span>
                    </label>
                    <Input
                        type="text"
                        id="organization-name"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="e.g. Acme Corporation"
                        className={inputClass}
                    />
                </div>

                {/* Website + Address */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="website" className={labelClass}>Website</label>
                        <Input
                            type="url"
                            id="website"
                            value={organizationWebsite}
                            onChange={(e) => setOrganizationWebsite(e.target.value)}
                            placeholder="https://example.com"
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label htmlFor="address" className={labelClass}>Address</label>
                        <Input
                            type="text"
                            id="address"
                            value={organizationAddress}
                            onChange={(e) => setOrganizationAddress(e.target.value)}
                            placeholder="City, Country"
                            className={inputClass}
                        />
                    </div>
                </div>

                {/* Industry + Size */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="industry" className={labelClass}>Industry</label>
                        <Input
                            type="text"
                            id="industry"
                            value={industry}
                            onChange={(e) => setIndustry(e.target.value)}
                            placeholder="e.g. Software, Healthcare"
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label htmlFor="organization-size" className={labelClass}>Organization size</label>
                        <select
                            id="organization-size"
                            value={organizationSize}
                            onChange={(e) => setOrganizationSize(e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Select range</option>
                            {ORG_SIZE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>{opt} employees</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* About */}
                <div>
                    <label htmlFor="organization-about" className={labelClass}>About the organization</label>
                    <Textarea
                        id="organization-about"
                        value={organizationAbout}
                        onChange={(e) => setOrganizationAbout(e.target.value)}
                        placeholder="Brief description of what the organization does..."
                        rows={4}
                        className={`${inputClass} resize-none`}
                    />
                </div>
            </div>


            {initialData?.verification_status === 'pending' && (
                <div className="rounded-lg border border-warning/30 bg-warning-subtle/70 p-4 text-sm font-medium text-warning-active">
                    An admin will review your company profile before you can publish internships.
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                {onCancel && (
                    <Button
                        variant="outline"
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="px-4"
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="gap-2 px-5"
                >
                    {isSubmitting && (
                        <svg aria-hidden="true" className="animate-spin h-4 w-4 text-primary-foreground" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                    )}
                    <span>{isSubmitting ? 'Saving...' : 'Save profile'}</span>
                </Button>
            </div>
        </form>
    );
};
