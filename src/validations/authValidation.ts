import * as Yup from 'yup';

// ── US 01 password rules ──
// 8-16 chars, uppercase, lowercase, digit, special char
const passwordRules = Yup.string()
  .required('Password is required')
  .min(8,  'Password must be 8 to 16 characters')
  .max(16, 'Password must be 8 to 16 characters')
  .matches(/[A-Z]/,        'Include at least one uppercase letter')
  .matches(/[a-z]/,        'Include at least one lowercase letter')
  .matches(/[0-9]/,        'Include at least one number')
  .matches(/[^a-zA-Z0-9]/, 'Include at least one special character');

// ── US 01: Full name — letters only, each word starts with capital ──
const fullNameRules = Yup.string()
  .required('Full name is required')
  .matches(
    /^[A-Za-z]+(?:\s[A-Za-z]+)*$/,
    'Full name must contain only letters (no numbers or special characters)'
  )
  .test(
    'each-word-capitalized',
    'First letter of each word must be capitalized',
    (val) => {
      if (!val) return false;
      return val.trim().split(/\s+/).every((w) => /^[A-Z]/.test(w));
    }
  )
  .min(2, 'Name must have at least 2 characters');

// ── US 01: Email — valid format with allowed domains (com, org, in) ──
const emailRules = Yup.string()
  .required('Email is required')
  .matches(
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|org|in)$/,
    'Email must be a valid address with a .com, .org, or .in domain'
  );

// ── US 01: Username — lowercase letters, digits, underscores allowed ──
const usernameRules = Yup.string()
  .required('Username is required')
  .min(3, 'Username must have at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .matches(
    /^[a-z0-9_.]+$/,
    'Username may only contain lowercase letters, digits, dots, and underscores'
  );

// ── Register schema (US 01) ──
export const registerSchema = Yup.object().shape({
  name:            fullNameRules,
  email:           emailRules,
  username:        usernameRules,
  password:        passwordRules,
  confirmPassword: Yup.string()
    .required('Confirm password is required')
    .oneOf([Yup.ref('password')], 'Passwords do not match'),
});

// ── Login schema (US 02) ──
export const loginSchema = Yup.object().shape({
  username: Yup.string().required('Please provide a valid username'),
  password: Yup.string().required('Please provide a valid password'),
});
