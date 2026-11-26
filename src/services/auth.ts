import { apiClient } from "../api/client";
import { LoginRequest, MeResponseData, RegisterRequest, RegisterResponseData, TokenResponse } from "../types/auth";
import { ApiResponse } from "../types/http";

export const authService = {
    async verifyEmail(email: string, code: string) {
        const { data } = await apiClient.post<ApiResponse<null>>(
            "/auth/verify-email", { email, code }
        );
        return data;
    },

    async resendVerification(email: string) {
        const { data } = await apiClient.post<ApiResponse<{ resend_after_seconds: number }>>(
            "/auth/resend-verification", { email }
        );
        return data;
    },

    async registerStudent(payload: RegisterRequest) {
        const { data } = await apiClient.post<ApiResponse<RegisterResponseData>>(
            "/auth/register/student",
            payload
        );
        return data;
    },

    async registerEmployer(payload: RegisterRequest) {
        const { data } = await apiClient.post<ApiResponse<RegisterResponseData>>(
            "/auth/register/employer",
            payload
        );
        return data;
    },

    async login(payload: LoginRequest) {
        const { data } = await apiClient.post<ApiResponse<TokenResponse>>(
            "/auth/login",
            payload
        );
        return data;
    },

    async refresh() {
        const { data } = await apiClient.post<ApiResponse<{ expires_at: string }>>(
            "/auth/refresh"
        );
        return data;
    },

    async logout() {
        try {
            await apiClient.post<ApiResponse<null>>("/auth/logout");
        } finally {
        }
    },

    async me() {
        const { data } = await apiClient.get<ApiResponse<MeResponseData>>(
            "/auth/me"
        );
        return data;
    },
};
