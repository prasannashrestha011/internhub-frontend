import { create } from "zustand";
import axios from "axios";
import { employerService } from "../services/recruiterProfile";
import { EmployerProfile, UpsertEmployerProfileRequest } from "../types/recruiterProfile";

interface RecruiterProfileState {
    isInitialized: boolean;
    profile: EmployerProfile | null;
    loading: boolean;
    error: string | null;
    initialize: () => Promise<void>;
    fetchProfile: () => Promise<void>;
    saveProfile: (payload: UpsertEmployerProfileRequest) => Promise<void>;
    updateLogo: (logo: File) => Promise<void>;
    reset: () => void;
}

export const useRecruiterProfileStore = create<RecruiterProfileState>((set, get) => ({
    isInitialized: false,
    profile: null,
    loading: false,
    error: null,
    initialize: async () => {
        if (get().isInitialized || get().loading) return;
        set({ loading: true, error: null });
        try {

            await Promise.all([get().fetchProfile()]);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            set({ error: err.message || "Failed to initialize employer profile." });
        }
        finally {
            set({ loading: false, isInitialized: true });
        }
    },

    fetchProfile: async () => {
        set({ loading: true, error: null });
        try {
            const data = await employerService.getMyProfile();
            set({ profile: data, loading: false });
        } catch {
            // 404 = no profile yet, not an unhandled error state
            set({ profile: null, loading: false });
        }
    },

    saveProfile: async (payload) => {
        set({ error: null });
        try {
            const data = await employerService.upsertMyProfile(payload);
            set({ profile: data });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            const errorMsg = err?.response?.data?.message || "Failed to save profile.";
            set({ error: errorMsg });
            throw new Error(errorMsg);
        }
    },
    updateLogo: async (logo: File) => {
        set({ error: null });
        try {
            const data = await employerService.updateLogo(logo);
            set(state => ({ profile: state.profile ? { ...state.profile, organization_logo: data.organization_logo } : null }));
        } catch (err) {
            const message = axios.isAxiosError<{ message?: string }>(err)
                ? err.response?.data?.message || "Company details saved, but the logo upload failed. Please try again."
                : "Company details saved, but the logo upload failed. Please try again.";
            set({ error: message });
            throw new Error(message);
        }
    },
    reset: () => set({ profile: null, loading: false, error: null }),
}));