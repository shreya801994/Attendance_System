// Email validation utilities
export const validateCollegeEmail = (email) => {
  return email.endsWith('@iiitnr.edu.in');
};

export const validateRollNumber = (rollNumber) => {
  // Basic validation for roll number format
  const rollPattern = /^\d{4}[A-Z]+\d{3}$/;
  return rollPattern.test(rollNumber);
};

export const validatePassword = (password) => {
  // Basic password validation
  return password.length >= 6;
};

export const validateName = (name) => {
  return name.trim().length >= 2;
};

// Form validation
export const validateLoginForm = (formData) => {
  const errors = {};
  
  if (!formData.email) {
    errors.email = 'Email is required';
  } else if (!validateCollegeEmail(formData.email)) {
    errors.email = 'Please use your college email (@iiitnr.edu.in)';
  }
  
  if (!formData.password) {
    errors.password = 'Password is required';
  } else if (!validatePassword(formData.password)) {
    errors.password = 'Password must be at least 6 characters';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateSignupForm = (formData) => {
  const errors = {};
  
  if (!formData.name) {
    errors.name = 'Name is required';
  } else if (!validateName(formData.name)) {
    errors.name = 'Name must be at least 2 characters';
  }
  
  if (!formData.email) {
    errors.email = 'Email is required';
  } else if (!validateCollegeEmail(formData.email)) {
    errors.email = 'Please use your college email (@iiitnr.edu.in)';
  }
  
  if (!formData.password) {
    errors.password = 'Password is required';
  } else if (!validatePassword(formData.password)) {
    errors.password = 'Password must be at least 6 characters';
  }
  
  if (formData.role === 'student') {
    if (!formData.rollNumber) {
      errors.rollNumber = 'Roll number is required for students';
    } else if (!validateRollNumber(formData.rollNumber)) {
      errors.rollNumber = 'Invalid roll number format (e.g., 2021UGCS001)';
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};