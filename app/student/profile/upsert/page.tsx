import { requireUser } from "@/src/lib/auth";
import type { Metadata } from "next";
import { StudentProfileForm } from "@/src/components/StudentProfile/StudentProfileForm";

export const metadata: Metadata = { title: "Student profile · Student Portal" };

export default async function StudentProfilePage() {
    await requireUser("student");

    return <StudentProfileForm />;
}
