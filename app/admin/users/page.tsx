import { requireUser } from "@/src/lib/auth";
import AdminListUsers from '@/src/components/Admin/ListUsers'
import React from 'react'

const page = async () => {
    await requireUser("admin");

    return <AdminListUsers />
}

export default page