import { requireUser } from "@/src/lib/auth";
import React from "react";
import { Check, Lightbulb, ShieldCheck } from "lucide-react";
import { IntershipForm } from "@/src/components/Internships/CreateInternShipForm";

export default async function CreateInternshipForm() {
    await requireUser("employer");




    return (
        <div className="employer-create min-h-screen bg-background pb-16 text-text-primary">

            <section className="recruiter-page !pb-0">
                <div className="max-w-2xl">
                    <h1 className="workspace-page-title">Find your next great intern</h1>
                    <p className="workspace-body mt-3 max-w-xl text-text-secondary">
                        Tell candidates what makes this opportunity stand out, then choose whether to publish it or keep it private.
                    </p>
                </div>
            </section>

            <main className="recruiter-page grid items-start gap-6 !pt-6 min-[80rem]:grid-cols-[minmax(0,1fr)_280px]">
                <IntershipForm />

                <aside className="space-y-4 lg:sticky lg:top-6">
                    <div className="rounded-lg border border-border bg-surface p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Lightbulb className="size-5 text-primary" />
                            <h2 className="workspace-section-title text-text-primary">Tips for a strong post</h2>
                        </div>
                        <ul className="space-y-3 text-sm leading-5 text-text-secondary">
                            {[
                                "Use a clear, searchable job title.",
                                "Describe the impact of the role, not only tasks.",
                                "Be transparent about salary and work mode.",
                                "Keep requirements focused on must-have skills.",
                            ].map((tip) => (
                                <li key={tip} className="flex gap-2.5">
                                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                                    <span>{tip}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex gap-3 rounded-lg border border-border bg-surface p-4 text-sm">
                        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                        <div>
                            <p className="font-semibold text-text-primary">You&apos;re in control</p>
                            <p className="mt-1 leading-5 text-text-secondary">Use the visibility toggle before submitting to publish now or save the internship privately.</p>
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
}
