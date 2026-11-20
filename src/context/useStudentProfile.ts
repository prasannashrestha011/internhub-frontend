import { create } from "zustand";
import axios from "axios";
import { StudentProfile, UpsertStudentProfileRequest } from "../types/studentProfile";
import { studentService } from "../services/studentProfile";

interface StudentProfileState {
    profile: StudentProfile | null;
    loading: boolean;
    hasLoaded: boolean;
    loadFailed: boolean;
    error: string | null;
    fetchProfile: () => Promise<void>;
    saveProfile: (payload: UpsertStudentProfileRequest) => Promise<void>;
    uploadProfilePicture: (file: File) => Promise<void>;
    reset: () => void;
}

export const useStudentProfileStore = create<StudentProfileState>((set) => ({
    profile: null,
    loading: false,
    hasLoaded: false,
    loadFailed: false,
    error: null,

    fetchProfile: async () => {
        set({ loading: true, loadFailed: false, error: null });
        try {
            const res = await studentService.getProfile();
            set({ profile: res.data, loading: false, hasLoaded: true });
        } catch (error) {
            const notFound = axios.isAxiosError(error) && error.response?.status === 404;
            set({ profile: null, loading: false, hasLoaded: true, loadFailed: !notFound });
        }
    },

    saveProfile: async (payload) => {
        set({ error: null });
        try {
            const res = await studentService.upsertProfile(payload);
            set({ profile: res.data });
        } catch (err) {
            const message = axios.isAxiosError<{ message?: string }>(err)
                ? err.response?.data?.message || "Failed to save profile. Please try again."
                : "Failed to save profile. Please try again.";
            set({ error: message });
            throw new Error(message);
        }
    },

    reset: () => set({ profile: null, loading: false, hasLoaded: false, loadFailed: false, error: null }),
    uploadProfilePicture: async (file) => {
        try {
            const res = await studentService.uploadProfilePicture(file);
            set({ profile: res.data, error: null });
        } catch (err) {
            const message = axios.isAxiosError<{ message?: string }>(err)
                ? err.response?.data?.message || "Profile details saved, but the picture upload failed. Please try again."
                : "Profile details saved, but the picture upload failed. Please try again.";
            set({ error: message });
            throw new Error(message);
        }
    },
}));
