import { requireUser } from "@/src/lib/auth";
import InternshipEditForm from "@/src/components/Internships/InternshipEditForm"

type Props = {
    params: Promise<{ id: string }>
}

export default async function Page({ params }: Props) {
    await requireUser("employer");

    const { id } = await params

    console.log(id)

    return <InternshipEditForm id={id} />
}