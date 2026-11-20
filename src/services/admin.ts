import { apiClient } from "../api/client";
import type { User } from "../types/auth";
import type { ApiResponse } from "../types/http";
import type { EmployerProfile } from "../types/recruiterProfile";
export const adminService = {
    async listUsers(page = 1, pageSize = 10): Promise<ApiResponse<User[]>> {
        return (await apiClient.get<ApiResponse<User[]>>("/admin/users", { params: { page, page_size: pageSize } })).data;
    },
    async listEmployers(page = 1): Promise<ApiResponse<EmployerProfile[]>> {
        return (await apiClient.get<ApiResponse<EmployerProfile[]>>("/admin/employers", { params: { page, page_size: 10 } })).data;
    },
    async updateEmployerApproval(id: string, status: "approved" | "rejected") {
        await apiClient.put(`/admin/employers/${id}/approval`, { status });
    },
};
