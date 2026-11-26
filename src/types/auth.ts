
export interface RegisterRequest {
    email: string;
    password: string;
    full_name: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface User {
    id: string; // Change to number if user.ID is an auto-incrementing integer
    email: string;
    full_name: string;
    role: "student" | "employer";
    created_at: string;
}

export interface LoginResponse {
    message: string;
    user: User;
}
export interface TokenResponse {
    access_token: string;
    refresh_token: string;
    expiry: string; // ISO timestamp
}

export interface RegisterResponseData {
    user_id: string;
    email: string;
    verification_required: boolean;
    email_sent: boolean;
    resend_after_seconds: number;
}

export interface MeResponseData {
    id: string;
    email: string;
    full_name: string;
    role: "student" | "employer";
}

// Wrapper matches responses.Success(c, status, message, data)
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

// Wrapper matches responses.Error / ErrorWithDetails
export interface ApiErrorResponse {
    success: false;
    message: string;
    code?: string;
    error?: string;
    details?: Record<string, unknown>;
}
