import { requireUser } from "@/src/lib/auth";
import { UploadResume } from "@/src/components/StudentProfile/UploadResume";
export const metadata = { title: "My CV | Student Portal" };
export default async function ResumePage() {
    await requireUser("student");

    return <div className="mx-auto flex max-w-7xl flex-col gap-6 p-6 sm:p-8">
        <header>
            <h1 className="workspace-page-title">My CV</h1>
        </header>
        <UploadResume />
    </div>;
}
