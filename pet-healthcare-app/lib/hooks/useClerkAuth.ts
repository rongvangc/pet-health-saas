/**
 * Clerk Authentication Hook
 * Bridge between Clerk and our auth store
 */

import { UserRole } from '@/constants/Enums';
import { useAuth, useSignIn, useSignUp, useUser } from '@clerk/clerk-expo';
import { useEffect } from 'react';
import { clearTokens, setTokens } from '../api/client';
import { useAuthStore } from '../store/auth.store';
import type { User } from '../types';

export function useClerkAuth() {
  const { isSignedIn, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const { signIn, isLoaded: signInLoaded } = useSignIn();
  const { signUp, isLoaded: signUpLoaded } = useSignUp();
  
  const { setUser, clearError } = useAuthStore();

  // Sync Clerk auth state with our store
  useEffect(() => {
    const syncAuth = async () => {
      if (isSignedIn && clerkUser) {
        // Get Clerk JWT token
        const token = await getToken();
        
        if (token) {
          // Store token for API requests
          await setTokens(token, ''); // Clerk handles refresh automatically
          
          // Map Clerk user to our User type
          const user: User = {
            id: clerkUser.id,
            clerkId: clerkUser.id,
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            firstName: clerkUser.firstName || '',
            lastName: clerkUser.lastName || '',
            phone: clerkUser.phoneNumbers[0]?.phoneNumber,
            imageUrl: clerkUser.imageUrl,
            role: UserRole.OWNER, // Default role, should be fetched from backend
            createdAt: clerkUser.createdAt?.toISOString() || new Date().toISOString(),
            updatedAt: clerkUser.updatedAt?.toISOString() || new Date().toISOString(),
          };
          
          setUser(user);
        }
      } else {
        // User signed out
        await clearTokens();
        setUser(null);
      }
    };

    syncAuth();
  }, [isSignedIn, clerkUser, getToken, setUser]);

  const handleSignIn = async (email: string, password: string) => {
    if (!signInLoaded) throw new Error('Sign in not ready');
    
    try {
      clearError();
      
      const result = await signIn.create({
        identifier: email,
        password,
      });

      // Session automatically activates after successful sign in
      
      return result;
    } catch (err: any) {
      throw new Error(err.errors?.[0]?.message || 'Sign in failed');
    }
  };

  const handleSignUp = async (email: string, password: string, fullName: string) => {
    if (!signUpLoaded) throw new Error('Sign up not ready');
    
    try {
      clearError();
      
      const result = await signUp.create({
        emailAddress: email,
        password,
        firstName: fullName.split(' ')[0],
        lastName: fullName.split(' ').slice(1).join(' ') || '',
      });

      // Send email verification code
      await result.prepareEmailAddressVerification({ strategy: 'email_code' });
      
      return result;
    } catch (err: any) {
      throw new Error(err.errors?.[0]?.message || 'Sign up failed');
    }
  };

  const verifyEmail = async (code: string) => {
    if (!signUpLoaded) throw new Error('Sign up not ready');
    
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      
      // Session automatically activates after successful verification
      
      return result;
    } catch (err: any) {
      throw new Error(err.errors?.[0]?.message || 'Verification failed');
    }
  };

  return {
    signIn: handleSignIn,
    signUp: handleSignUp,
    verifyEmail,
    isLoaded: signInLoaded && signUpLoaded,
  };
}
