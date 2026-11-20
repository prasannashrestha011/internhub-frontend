import { requireUser } from "@/src/lib/auth";
import type { Metadata } from "next";
import StudentDashboardPage from "@/src/components/StudentProfile/Dashboard";

export const metadata: Metadata = {
    title: "Internship dashboard | Student Portal",
    description: "Track your internship applications and prepare your Student Portal profile.",
};

export default async function StudentDashboard() {
    await requireUser("student");

    return <StudentDashboardPage />;
}
