import type { StudentProfile } from "../types/studentProfile";

export function calculateProfileStrength(profile: StudentProfile | null, hasCV: boolean): number {
    if (!profile) return 0;

    const fields = [
        "full_name", "phone", "location", "bio", "profile_picture",
        "college_name", "degree", "faculty_or_major", "current_semester",
        "linkedin_url", "github_url", "portfolio_url",
    ] as const;
    const completed = [
        ...fields.map((field) => Boolean(profile[field]?.trim())),
        Number.isInteger(profile.graduation_year) && profile.graduation_year > 0 && profile.graduation_year <= 9999,
        hasCV,
    ];

    return Math.round(completed.filter(Boolean).length / completed.length * 100);
}
