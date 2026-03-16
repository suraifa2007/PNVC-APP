// Input validation utilities for voting system

export const validatePollTitle = (title) => {
  if (!title || typeof title !== 'string') {
    return { valid: false, message: 'Poll title is required' };
  }
  
  const trimmedTitle = title.trim();
  if (trimmedTitle.length === 0) {
    return { valid: false, message: 'Poll title cannot be empty' };
  }
  
  if (trimmedTitle.length < 3) {
    return { valid: false, message: 'Poll title must be at least 3 characters' };
  }
  
  if (trimmedTitle.length > 200) {
    return { valid: false, message: 'Poll title must be less than 200 characters' };
  }
  
  // Check for potentially dangerous content
  const dangerousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi
  ];
  
  for (const pattern of dangerousPatterns) {
    if (pattern.test(trimmedTitle)) {
      return { valid: false, message: 'Poll title contains invalid characters' };
    }
  }
  
  return { valid: true, message: '', sanitized: trimmedTitle };
};

export const validatePollOptions = (options) => {
  if (!Array.isArray(options)) {
    return { valid: false, message: 'Options must be an array' };
  }
  
  const validOptions = options.filter(opt => opt && typeof opt.text === 'string' && opt.text.trim().length > 0);
  
  if (validOptions.length < 2) {
    return { valid: false, message: 'At least 2 valid options are required' };
  }
  
  if (validOptions.length > 10) {
    return { valid: false, message: 'Maximum 10 options allowed' };
  }
  
  // Validate each option
  for (let i = 0; i < validOptions.length; i++) {
    const option = validOptions[i];
    const trimmedText = option.text.trim();
    
    if (trimmedText.length === 0) {
      return { valid: false, message: `Option ${i + 1} cannot be empty` };
    }
    
    if (trimmedText.length > 100) {
      return { valid: false, message: `Option ${i + 1} must be less than 100 characters` };
    }
    
    // Check for dangerous content
    const dangerousPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi
    ];
    
    for (const pattern of dangerousPatterns) {
      if (pattern.test(trimmedText)) {
        return { valid: false, message: `Option ${i + 1} contains invalid characters` };
      }
    }
    
    // Update with sanitized text
    option.text = trimmedText;
  }
  
  return { valid: true, message: '', sanitized: validOptions };
};

export const validateUserInput = (input, fieldName = 'field') => {
  if (!input || typeof input !== 'string') {
    return { valid: false, message: `${fieldName} is required` };
  }
  
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { valid: false, message: `${fieldName} cannot be empty` };
  }
  
  // Basic XSS prevention
  const sanitized = trimmed
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript protocol
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
  
  return { valid: true, message: '', sanitized };
};

export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return { valid: false, message: 'Email is required' };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return { valid: false, message: 'Please enter a valid email address' };
  }
  
  return { valid: true, message: '', sanitized: email.trim() };
};

export const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' };
  }
  
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  
  if (password.length > 128) {
    return { valid: false, message: 'Password must be less than 128 characters' };
  }
  
  return { valid: true, message: '' };
};
