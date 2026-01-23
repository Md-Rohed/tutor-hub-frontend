import apiClient from './apiClient';

// TypeScript interfaces
export interface TutorInfo {
    subjects: string[];
    experienceInYears: number;
    qualifications: string[];
    availableAreas: string[];
}

export interface RegisterUserRequest {
    name: string;
    email: string;
    password: string;
    role: 'STUDENT' | 'TUTOR';
    tutorInfo?: TutorInfo;
}

export interface RegisterUserResponse {
    id: string;
    name: string;
    email: string;
    role: string;
    message?: string;
}

// API Functions
export const registerUser = async (
    userData: RegisterUserRequest
): Promise<RegisterUserResponse> => {
    try {
        const response = await apiClient.post<RegisterUserResponse>('/api/user', userData);
        return response.data;
    } catch (error: any) {
        // Re-throw with more context
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 409) {
            throw new Error('User with this email already exists');
        } else if (error.response?.status === 400) {
            throw new Error('Invalid registration data. Please check all fields.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Registration failed. Please try again.');
    }
};
