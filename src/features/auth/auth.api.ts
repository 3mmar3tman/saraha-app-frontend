
import api from "../../api/axios";
import type { User } from "./auth.types";

// Get Current User Response
export interface GetCurrentUserResponse {
  success: boolean;
  data: User;
}

// Register
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  age?: number;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
}

// Verify Email
export interface VerifyEmailData {
  email: string;
  otp: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
}

// Login
export interface LoginData {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
  };
}

// API Functions

export const registerUser = async (
  data: RegisterData
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>("/auth/register", data);
  return response.data;
};

export const verifyEmail = async (
  data: VerifyEmailData
): Promise<VerifyEmailResponse> => {
  const response = await api.post<VerifyEmailResponse>(
    "/auth/verify-email",
    data
  );
  return response.data;
};

export const loginUser = async (
  data: LoginData
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/auth/login", data);
  return response.data;
};

export const getCurrentUser =
  async (): Promise<GetCurrentUserResponse> => {
    const response = await api.get<GetCurrentUserResponse>("/auth/me");
    return response.data;
  };

  export interface UpdateProfileData {
  name?: string;
  age?: number;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: User;
}

export const updateProfile = async (
  data: UpdateProfileData
): Promise<UpdateProfileResponse> => {
  const response = await api.patch<UpdateProfileResponse>(
    "/auth/profile",
    data
  );

  return response.data;
};

// Change Password
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  token: string;
}

export const changePassword = async (
  data: ChangePasswordData
): Promise<ChangePasswordResponse> => {
  const response = await api.patch<ChangePasswordResponse>(
    "/auth/change-password",
    data
  );

  return response.data;
};

// Logout from All Devices
export interface LogoutAllDevicesResponse {
  success: boolean;
  message: string;
}

export const logoutAllDevices = async (): Promise<LogoutAllDevicesResponse> => {
  const response = await api.post<LogoutAllDevicesResponse>(
    "/auth/logout-all-devices"
  );

  return response.data;
};
export interface UploadProfilePictureResponse {
  success: boolean;
  message: string;
  user: User;
}

export const uploadProfilePicture = async (
  file: File
): Promise<UploadProfilePictureResponse> => {
  const formData = new FormData();

  formData.append("profilePicture", file);

  const response = await api.post<UploadProfilePictureResponse>(
    "/auth/profile-picture",
    formData
  );

  return response.data;
};
