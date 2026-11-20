import { requireUser } from "@/src/lib/auth";
import { redirect } from "next/navigation";

export default async function DocumentPage() {
    await requireUser("student");

    redirect("/student/profile/documents");
}
