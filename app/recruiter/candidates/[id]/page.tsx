import { requireUser } from "@/src/lib/auth";
import RecruiterApplicationDetailView from "@/src/components/Applications/RecruiterApplicationDetailView";

export default async function Page({
    params,
}: PageProps<"/recruiter/candidates/[id]">) {
    await requireUser("employer");

    const { id } = await params;

    return <RecruiterApplicationDetailView id={id} />;
}
