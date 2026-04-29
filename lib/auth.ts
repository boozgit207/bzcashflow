import { User } from '@/types';
import { getUserByEmail, saveUser, setCurrentUser, getCurrentUser } from './storage';

// Simple hash function for demonstration (in production, use bcrypt or similar)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

// Biometric authentication (WebAuthn)
export async function isBiometricAvailable(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  return 'credentials' in navigator && typeof PublicKeyCredential !== 'undefined';
}

export async function registerBiometric(userId: string): Promise<boolean> {
  try {
    if (!await isBiometricAvailable()) return false;
    
    // This is a simplified version - in production, you'd need a proper WebAuthn flow
    // For this demo, we'll just store a flag indicating biometric is enabled
    return true;
  } catch (error) {
    console.error('Biometric registration failed:', error);
    return false;
  }
}

export async function authenticateWithBiometric(): Promise<boolean> {
  try {
    if (!await isBiometricAvailable()) return false;
    
    // Simplified WebAuthn authentication
    return true;
  } catch (error) {
    console.error('Biometric authentication failed:', error);
    return false;
  }
}

// User registration
export async function registerUser(
  firstName: string,
  lastName: string,
  email: string,
  sex: 'male' | 'female' | 'other',
  password: string,
  secretQuestion?: string,
  secretAnswer?: string,
  profilePhoto?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if user already exists
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return { success: false, error: 'Un utilisateur avec cet email existe déjà' };
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Hash secret answer if provided
    let secretAnswerHash: string | undefined;
    if (secretAnswer) {
      secretAnswerHash = await hashPassword(secretAnswer.toLowerCase());
    }

    // Create user
    const newUser: User = {
      id: crypto.randomUUID(),
      firstName,
      lastName,
      email: email.toLowerCase(),
      sex,
      passwordHash,
      secretQuestion,
      secretAnswerHash,
      profilePhoto,
      preferredCurrency: 'XAF',
      isGuest: false,
      createdAt: new Date(),
    };

    saveUser(newUser);
    return { success: true };
  } catch (error) {
    console.error('Registration failed:', error);
    return { success: false, error: 'Erreur lors de l\'inscription' };
  }
}

// User login
export async function loginUser(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    const user = getUserByEmail(email);
    if (!user) {
      return { success: false, error: 'Email ou mot de passe incorrect' };
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return { success: false, error: 'Email ou mot de passe incorrect' };
    }

    setCurrentUser(user);
    return { success: true, user };
  } catch (error) {
    console.error('Login failed:', error);
    return { success: false, error: 'Erreur lors de la connexion' };
  }
}

// Account recovery
export async function recoverAccount(
  email: string,
  secretAnswer: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = getUserByEmail(email);
    if (!user || !user.secretQuestion || !user.secretAnswerHash) {
      return { success: false, error: 'Aucune question secrète configurée pour ce compte' };
    }

    const isValid = await verifyPassword(secretAnswer.toLowerCase(), user.secretAnswerHash);
    if (!isValid) {
      return { success: false, error: 'Réponse incorrecte' };
    }

    // Update password
    user.passwordHash = await hashPassword(newPassword);
    saveUser(user);

    return { success: true };
  } catch (error) {
    console.error('Account recovery failed:', error);
    return { success: false, error: 'Erreur lors de la récupération' };
  }
}

// Guest mode
export async function createGuestSession(): Promise<User> {
  const guestUser: User = {
    id: crypto.randomUUID(),
    firstName: 'Invité',
    lastName: '',
    email: `guest_${Date.now()}@demo.local`,
    sex: 'other',
    passwordHash: '',
    preferredCurrency: 'XAF',
    isGuest: true,
    createdAt: new Date(),
  };

  setCurrentUser(guestUser);
  return guestUser;
}

// Logout
export function logout(): void {
  setCurrentUser(null);
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

// Get current authenticated user
export function getAuthUser(): User | null {
  return getCurrentUser();
}
