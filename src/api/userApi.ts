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

// Helper to get full profile image URL
export const getProfileImageUrl = (path: string | null | undefined): string | undefined => {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;

    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    // Remove trailing slash from baseUrl if present
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    // Ensure path starts with /
    const cleanPath = path.startsWith('/') ? path : `/${path}`;

    return `${cleanBaseUrl}${cleanPath}`;
};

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
    profilePicPath?: string;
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
    data: UpdateUserProfileRequest,
    profilePic?: File | null
): Promise<GetUserResponse> => {
    try {
        const formData = new FormData();

        if (profilePic) {
            formData.append('profilePic', profilePic);
        }

        // Send 'user' as a Blob with application/json type is best for Spring Boot
        const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        formData.append('user', jsonBlob);

        // Explicitly remove Content-Type so browser sets it with boundary
        const response = await apiClient.put<GetUserResponse>(`/api/user/${userId}`, formData, {
            headers: {
                'Content-Type': undefined as unknown as string, // Force axios/browser to set multipart/form-data with boundary
            },
        });
        return response.data;
    } catch (error: any) {
        console.error("Update profile error:", error);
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

// Post Tuition Requirement interfaces
export interface PostTuitionRequirementRequest {
    user: {
        id: number | string;
    };
    tutorInfo: {
        subjects: string[];
        studentLevel: string;
        availableAreas: string[];
        preferredTimeForTutoring: string[];
        tutionModes: string[];
        addtionalDetails?: string;
    };
}

export interface PostTuitionResponse {
    id?: number | string;
    message?: string;
    status?: string;
}

// Post Tuition Requirement API function
export const postTuitionRequirement = async (
    data: PostTuitionRequirementRequest
): Promise<PostTuitionResponse> => {
    try {
        const response = await apiClient.post<PostTuitionResponse>('/api/post', data);
        return response.data;
    } catch (error: any) {
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 401) {
            throw new Error('Unauthorized. Please login again.');
        } else if (error.response?.status === 400) {
            throw new Error('Invalid tuition data. Please check all fields.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Failed to post tuition requirement. Please try again.');
    }
};

// Get Tuition Posts interface
export interface TuitionPost {
    id: number;
    tutorInfo: {
        addtionalDetails: string;
        availableAreas: string[];
        experienceInYears: number;
        id: number;
        preferredTimeForTutoring: string[];
        qualifications: string[] | null;
        studentLevel: string;
        subjects: string[];
        tutionModes: string[];
    };
    user: {
        bio: string;
        email: string;
        id: number;
        name: string;
        password: string;
        phoneNumber: string;
        profilePicPath: string | null;
        role: string;
        tutorInfo: any;
    };
}

// Get Tuition Posts API function
export const getTuitionPosts = async (): Promise<TuitionPost[]> => {
    try {
        const response = await apiClient.get<TuitionPost[]>('/api/post');
        return response.data;
    } catch (error: any) {
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 401) {
            throw new Error('Unauthorized. Please login again.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Failed to fetch tuition posts. Please try again.');
    }
};

// Get Tuition Post by ID API function
export const getTuitionPostById = async (postId: number): Promise<TuitionPost> => {
    try {
        const response = await apiClient.get<TuitionPost>(`/api/post/${postId}`);
        return response.data;
    } catch (error: any) {
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 404) {
            throw new Error('Tuition post not found.');
        } else if (error.response?.status === 401) {
            throw new Error('Unauthorized. Please login again.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Failed to fetch tuition post details. Please try again.');
    }
};

// Update Password interfaces
export interface UpdatePasswordRequest {
    password: string;
}

export interface UpdatePasswordResponse {
    message: string;
}

// Update Password API function
export const updatePassword = async (userId: number, password: string): Promise<UpdatePasswordResponse> => {
    try {
        const response = await apiClient.put<UpdatePasswordResponse>(
            `/api/user/${userId}/password-update`,
            { password }
        );
        return response.data;
    } catch (error: any) {
        if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
        } else if (error.response?.status === 404) {
            throw new Error('User not found.');
        } else if (error.response?.status === 401) {
            throw new Error('Unauthorized. Please login again.');
        } else if (error.response?.status === 400) {
            throw new Error('Invalid password format.');
        } else if (error.message === 'Network Error') {
            throw new Error('Unable to connect to server. Please check your connection.');
        }
        throw new Error('Failed to update password. Please try again.');
    }
};
