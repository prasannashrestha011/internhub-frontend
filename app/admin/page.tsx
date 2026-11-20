import { requireUser } from "@/src/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
    await requireUser("admin");

    redirect("/admin/dashboard");
}
