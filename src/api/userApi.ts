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
    phoneNumber: string;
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

// Login interfaces
export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    id: string;
    name: string;
    email: string;
    role: string;
    token?: string;
    message?: string;
}

// Login API function
export const loginUser = async (
    credentials: LoginRequest
): Promise<LoginResponse> => {
    try {
        const response = await apiClient.post<LoginResponse>('/api/user/login', credentials);
        return response.data;
    } catch (error: any) {
        // Re-throw with more context
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 401) {
            throw new Error('Invalid username or password');
        } else if (error.response?.status === 400) {
            throw new Error('Invalid login credentials. Please check all fields.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Login failed. Please try again.');
    }
};

// Get User by ID interface
export interface GetUserResponse {
    name: string;
    email: string;
    password: string;
    phoneNumber?: string;
    bio?: string;
    role: string;
    id?: number;
    tutorInfo?: TutorInfo;
}

// Get User by ID API function
export const getUserById = async (userId: string | number): Promise<GetUserResponse> => {
    try {
        const response = await apiClient.get<GetUserResponse>(`/api/user/${userId}`);
        return response.data;
    } catch (error: any) {
        // Re-throw with more context
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 404) {
            throw new Error('User not found');
        } else if (error.response?.status === 401) {
            throw new Error('Unauthorized. Please login again.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Failed to fetch user data. Please try again.');
    }
};

// Update User Profile interface
export interface UpdateUserProfileRequest {
    name: string;
    email: string;
    phoneNumber?: string;
    bio?: string;
    role: 'STUDENT' | 'TUTOR';
    tutorInfo?: TutorInfo;
}

// Update User Profile API function
export const updateUserProfile = async (
    userId: string | number,
    data: UpdateUserProfileRequest
): Promise<GetUserResponse> => {
    try {
        const response = await apiClient.put<GetUserResponse>(`/api/user/${userId}`, data);
        return response.data;
    } catch (error: any) {
        // Re-throw with more context
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 404) {
            throw new Error('User not found');
        } else if (error.response?.status === 401) {
            throw new Error('Unauthorized. Please login again.');
        } else if (error.response?.status === 400) {
            throw new Error('Invalid data. Please check all fields.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Failed to update profile. Please try again.');
    }
};
