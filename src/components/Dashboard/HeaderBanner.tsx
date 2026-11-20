import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const HeaderBanner = () => {
    return (
        <header className="employer-page-header flex flex-wrap items-start justify-between gap-5">
            <div>
                <h1 className="workspace-page-title text-text-primary">Employer dashboard</h1>
                <p className="workspace-body mt-1 text-text-muted">
                    Manage your openings, review candidates, and keep your company profile up to date.
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <Link
                    href="/recruiter/profile"
                    className={cn(buttonVariants({ variant: "outline" }), "min-h-11 px-4")}
                >
                    Edit profile
                </Link>
                <Link
                    href="/recruiter/internships/create"
                    className={cn(buttonVariants(), "min-h-11 px-4")}
                >
                    <Plus className="mr-1 size-4" />
                    Post an internship
                </Link>
            </div>
        </header>
    )
}

export default HeaderBanner
