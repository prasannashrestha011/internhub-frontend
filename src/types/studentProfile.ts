// Matches Go models.StudentProfile / StudentDocument

export interface StudentProfile {
    id: string;
    user_id: string;
    full_name: string;
    profile_picture?: string;
    phone: string;
    location: string;
    bio: string;
    college_name: string;
    degree: string;
    faculty_or_major: string;
    current_semester: string;
    graduation_year: number;
    linkedin_url: string;
    github_url: string;
    portfolio_url: string;
    created_at: string;
    updated_at: string;
}

// Body for POST /students/me/profile — server sets id/user_id/updated_at
export type UpsertStudentProfileRequest = Omit<
    StudentProfile,
    "id" | "user_id" | "created_at" | "updated_at" | "profile_picture"
>;

export interface StudentDocument {
    url?: string;
    id: string;
    profile_id: string;
    user_id: string;
    file_name: string;
    mime_type: string;
    size: number;
    created_at: string;
}

export interface StudentApplicationStats {
    total_applications: number;
    approved_applications: number;
    rejected_applications: number;
    pending_applications: number;
    withdrawn_applications: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}
