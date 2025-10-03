import { useState, useEffect } from 'react';
import { getCurrentUser, saveUser, clearCurrentUser, findUserByEmail, addUser } from '../utils/storage';
import { validateLoginForm, validateSignupForm } from '../utils/validation';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Initialize auth state
  useEffect(() => {
    const savedUser = getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (formData) => {
    setError('');
    setIsLoading(true);

    try {
      // Validate form
      const validation = validateLoginForm(formData);
      if (!validation.isValid) {
        const firstError = Object.values(validation.errors)[0];
        setError(firstError);
        setIsLoading(false);
        return { success: false, error: firstError };
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Find user
      const foundUser = findUserByEmail(formData.email);
      if (!foundUser) {
        const errorMsg = 'User not found. Please sign up first.';
        setError(errorMsg);
        setIsLoading(false);
        return { success: false, error: errorMsg };
      }

      // Save user session
      saveUser(foundUser);
      setUser(foundUser);
      setIsLoading(false);
      
      return { success: true, user: foundUser };
    } catch (err) {
      const errorMsg = 'An error occurred during login. Please try again.';
      setError(errorMsg);
      setIsLoading(false);
      return { success: false, error: errorMsg };
    }
  };

  const signup = async (formData) => {
    setError('');
    setIsLoading(true);

    try {
      // Validate form
      const validation = validateSignupForm(formData);
      if (!validation.isValid) {
        const firstError = Object.values(validation.errors)[0];
        setError(firstError);
        setIsLoading(false);
        return { success: false, error: firstError };
      }

      // Check if user already exists
      const existingUser = findUserByEmail(formData.email);
      if (existingUser) {
        const errorMsg = 'User with this email already exists. Please login instead.';
        setError(errorMsg);
        setIsLoading(false);
        return { success: false, error: errorMsg };
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        email: formData.email,
        name: formData.name,
        role: formData.role,
        rollNumber: formData.role === 'student' ? formData.rollNumber : undefined,
        createdAt: new Date().toISOString()
      };

      // Save user to database
      addUser(newUser);
      
      // Save user session
      saveUser(newUser);
      setUser(newUser);
      setIsLoading(false);
      
      return { success: true, user: newUser };
    } catch (err) {
      const errorMsg = 'An error occurred during signup. Please try again.';
      setError(errorMsg);
      setIsLoading(false);
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    clearCurrentUser();
    setUser(null);
    setError('');
  };

  const updateUser = (updatedUser) => {
    saveUser(updatedUser);
    setUser(updatedUser);
  };

  const clearError = () => {
    setError('');
  };

  return {
    user,
    isLoading,
    error,
    login,
    signup,
    logout,
    updateUser,
    clearError,
    isAuthenticated: !!user,
    isTeacher: user?.role === 'teacher',
    isStudent: user?.role === 'student'
  };
};