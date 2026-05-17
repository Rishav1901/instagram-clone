import * as Yup from 'yup';

export const createInputClasses = (hasError: boolean) =>
  hasError ? 'form-control shadow-none is-invalid' : 'form-control shadow-none';

export const passwordRules = Yup.string()
  .required('Password is required')
  .min(8, 'Password must be 8 to 16 characters')
  .max(16, 'Password must be 8 to 16 characters')
  .matches(/[A-Z]/, 'Include at least one uppercase letter')
  .matches(/[a-z]/, 'Include at least one lowercase letter')
  .matches(/[0-9]/, 'Include at least one number')
  .matches(/[^a-zA-Z0-9]/, 'Include at least one special character');
