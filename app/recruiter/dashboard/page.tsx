import { requireUser } from "@/src/lib/auth";
import EmployerSystemDashboard from '@/src/components/Dashboard/RecruiterDashboard'
import React from 'react'

const page = async () => {
    await requireUser("employer");

    return <EmployerSystemDashboard />
}

export default page