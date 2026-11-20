import { requireUser } from "@/src/lib/auth";
import RecruiterProfilePage from "@/src/components/RecruiterProfile/ProfilePage";

export default async function ProfilePage() {
    await requireUser("employer");

    return <RecruiterProfilePage />;
}
