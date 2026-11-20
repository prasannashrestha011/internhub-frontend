import { apiClient } from "../api/client";
import type { ApiResponse, StudentApplicationStats, StudentDocument, StudentProfile, UpsertStudentProfileRequest } from "../types/studentProfile";
export const studentService = {
    async uploadProfilePicture(file: File) {
        const form = new FormData();
        form.append("file", file);
        return (await apiClient.post<ApiResponse<StudentProfile>>("/students/me/profile/picture", form, { headers: { "Content-Type": "multipart/form-data" } })).data;
    },
    async getProfile() { return (await apiClient.get<ApiResponse<StudentProfile>>("/students/me/profile")).data; },
    async upsertProfile(payload: UpsertStudentProfileRequest) { return (await apiClient.post<ApiResponse<StudentProfile>>("/students/me/profile", payload)).data; },
    async getApplicationStats() { return (await apiClient.get<ApiResponse<StudentApplicationStats>>("/students/me/stats")).data; },
    async getResume() { return (await apiClient.get<ApiResponse<StudentDocument | null>>("/students/me/resume")).data; },
    async deleteResume() { return (await apiClient.delete<ApiResponse<null>>("/students/me/resume")).data; },
    async uploadResume(file: File) {
        const form = new FormData();
        form.append("file", file);
        return (await apiClient.put<ApiResponse<StudentDocument>>("/students/me/resume", form, { headers: { "Content-Type": "multipart/form-data" } })).data;
    },
};
