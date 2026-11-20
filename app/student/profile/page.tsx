import { requireUser } from "@/src/lib/auth";
import DisplayStudentProfile from '@/src/components/StudentProfile/DisplayStudentProfile'

export default async function page() {
    await requireUser("student");

    return <DisplayStudentProfile />
}
