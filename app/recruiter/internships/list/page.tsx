import { requireUser } from "@/src/lib/auth";
import { CompanyInternshipsListPage } from '@/src/components/Internships/CompanyInternshipsList'
import React from 'react'

const page = async () => {
    await requireUser("employer");

    return <CompanyInternshipsListPage />
}

export default page