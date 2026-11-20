import { apiClient } from '../api/client'; // Adjust path to your axios instance
import {
    EmployerProfile,
    UpsertEmployerProfileRequest,

} from '../types/recruiterProfile';
import { ApiResponse } from '../types/http';

export const employerService = {
    // Get the authenticated employer's profile
    async getMyProfile(): Promise<EmployerProfile> {
        const response = await apiClient.get<ApiResponse<EmployerProfile>>('/recruiters/me/profile');
        return response.data.data;
    },

    // Create or update the authenticated employer's profile
    async upsertMyProfile(payload: UpsertEmployerProfileRequest): Promise<EmployerProfile> {
        const response = await apiClient.put<ApiResponse<EmployerProfile>>('/recruiters/me/profile', payload);
        return response.data.data;
    },

    async updateLogo(logo: File): Promise<{ organization_logo: string }> {
        const formData = new FormData();
        formData.append('logo', logo);
        const response = await apiClient.post<ApiResponse<{ organization_logo: string }>>('/recruiters/me/profile/logo', formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        return response.data.data;
    },

};
