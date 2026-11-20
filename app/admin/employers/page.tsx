import { requireUser } from "@/src/lib/auth";
import EmployersList from "@/src/components/Admin/EmployersList";
export default async function EmployersPage() {
    await requireUser("admin");

    return <EmployersList />;
}

