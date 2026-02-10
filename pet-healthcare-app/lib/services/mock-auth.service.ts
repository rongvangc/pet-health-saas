/**
 * Mock Auth Service
 * For development/testing without backend
 */

import { UserRole } from '@/constants/Enums';
import type { AuthTokens, User } from '@/lib/types';

const MOCK_USERS = [
  {
    id: '1',
    clerkId: 'user_mock_1',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+84 901 234 567',
    role: UserRole.OWNER,
    imageUrl: 'https://via.placeholder.com/150',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    clerkId: 'user_mock_2',
    email: 'vet@example.com',
    firstName: 'Dr. Sarah',
    lastName: 'Johnson',
    phone: '+84 901 234 568',
    role: UserRole.VET,
    organizationId: 'clinic_1',
    imageUrl: 'https://via.placeholder.com/150',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const MOCK_TOKEN = 'mock_jwt_token_12345';

/**
 * Simulate API delay
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mock login - accepts any email/password
 */
export const mockLogin = async (email: string, password: string) => {
  await delay(1000); // Simulate network delay

  const user = MOCK_USERS.find(u => u.email === email);
  
  if (!user) {
    // Accept any email for demo
    const newUser: User = {
      id: `mock_${Date.now()}`,
      clerkId: `user_mock_${Date.now()}`,
      email,
      firstName: email.split('@')[0],
      lastName: 'User',
      role: UserRole.OWNER,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      data: {
        user: newUser,
        tokens: {
          accessToken: MOCK_TOKEN,
          refreshToken: MOCK_TOKEN,
        } as AuthTokens,
      },
      message: 'Login successful',
    };
  }

  return {
    data: {
      user,
      tokens: {
        accessToken: MOCK_TOKEN,
        refreshToken: MOCK_TOKEN,
      } as AuthTokens,
    },
    message: 'Login successful',
  };
};

/**
 * Mock signup
 */
export const mockSignup = async (data: any) => {
  await delay(1000);

  const newUser: User = {
    id: `mock_${Date.now()}`,
    clerkId: `user_mock_${Date.now()}`,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    role: data.role || UserRole.OWNER,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return {
    data: {
      user: newUser,
      tokens: {
        accessToken: MOCK_TOKEN,
        refreshToken: MOCK_TOKEN,
      } as AuthTokens,
    },
    message: 'Signup successful',
  };
};

/**
 * Mock get current user
 */
export const mockGetCurrentUser = async () => {
  await delay(500);

  return {
    data: MOCK_USERS[0],
    message: 'User fetched successfully',
  };
};

/**
 * Check if mock mode is enabled
 */
export const isMockEnabled = () => {
  return process.env.EXPO_PUBLIC_ENABLE_MOCK_AUTH === 'true';
};
