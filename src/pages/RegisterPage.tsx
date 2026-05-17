import React, { useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { registerSchema } from '../validations/authValidation';
import { registerUser, clearAuthError } from '../features/auth/authSlice';
import { Routes as R } from '../constants/routes';
import PasswordStrengthMeter from '../components/forms/PasswordStrengthMeter';

const RegisterPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth     = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (auth.error)           { toast.error(auth.error); dispatch(clearAuthError()); }
    if (auth.isAuthenticated) navigate(R.feed);
  }, [auth.error, auth.isAuthenticated, dispatch, navigate]);

  return (
    <div className="ig-center-auth">
      <div className="rp-card">

        {/* Logo */}
        <div className="rp-logo">Instagram</div>
        <p className="rp-tagline">Sign up to see photos and videos from your friends.</p>

        {/* Facebook */}
        <button className="rp-fb-btn" type="button">
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#1877f2" d="M24 12.073C24 5.404 18.628 0 12 0S0 5.404 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.532-4.697 1.313 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.883v2.27h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
          </svg>
          Continue with Facebook
        </button>

        <div className="rp-or"><span>OR</span></div>

        <Formik
          initialValues={{ name: '', email: '', username: '', password: '', confirmPassword: '' }}
          validationSchema={registerSchema}
          validateOnChange
          validateOnBlur
          onSubmit={async (values) => {
            try {
              await dispatch(
                registerUser({ name: values.name, email: values.email, username: values.username, password: values.password })
              ).unwrap();
              toast.success('Account created! Welcome to Instagram.');
            } catch (err: any) {
              toast.error(err || 'Registration failed.');
            }
          }}
        >
          {({ errors, touched, values, isSubmitting }) => (
            <Form className="rp-form">

              <Field name="email">
                {({ field }: any) => (
                  <div className="rp-field">
                    <input
                      {...field}
                      className={`rp-input${touched.email && errors.email ? ' err' : ''}`}
                      placeholder="Mobile number or email"
                      autoComplete="email"
                    />
                    <ErrorMessage name="email" component="p" className="rp-err" />
                  </div>
                )}
              </Field>

              <Field name="name">
                {({ field }: any) => (
                  <div className="rp-field">
                    <input
                      {...field}
                      className={`rp-input${touched.name && errors.name ? ' err' : ''}`}
                      placeholder="Full name"
                      autoComplete="name"
                    />
                    <ErrorMessage name="name" component="p" className="rp-err" />
                  </div>
                )}
              </Field>

              <Field name="username">
                {({ field }: any) => (
                  <div className="rp-field">
                    <input
                      {...field}
                      className={`rp-input${touched.username && errors.username ? ' err' : ''}`}
                      placeholder="Username"
                      autoComplete="username"
                    />
                    <ErrorMessage name="username" component="p" className="rp-err" />
                  </div>
                )}
              </Field>

              <Field name="password">
                {({ field }: any) => (
                  <div className="rp-field">
                    <input
                      {...field}
                      type="password"
                      className={`rp-input${touched.password && errors.password ? ' err' : ''}`}
                      placeholder="Password"
                      autoComplete="new-password"
                    />
                    <PasswordStrengthMeter password={values.password} />
                    <ErrorMessage name="password" component="p" className="rp-err" />
                  </div>
                )}
              </Field>

              <Field name="confirmPassword">
                {({ field }: any) => {
                  const showErr = errors.confirmPassword && (touched.confirmPassword || field.value.length > 0);
                  return (
                    <div className="rp-field">
                      <input
                        {...field}
                        type="password"
                        className={`rp-input${showErr ? ' err' : ''}`}
                        placeholder="Confirm password"
                        autoComplete="new-password"
                      />
                      {showErr && <p className="rp-err">{errors.confirmPassword as string}</p>}
                    </div>
                  );
                }}
              </Field>

              <p className="rp-terms">
                By signing up, you agree to our{' '}
                <span className="rp-link">Terms</span>,{' '}
                <span className="rp-link">Privacy Policy</span> and{' '}
                <span className="rp-link">Cookies Policy</span>.
              </p>

              <button type="submit" className="rp-btn" disabled={isSubmitting || auth.loading}>
                {auth.loading || isSubmitting ? <span className="rp-spinner" /> : 'Sign up'}
              </button>
            </Form>
          )}
        </Formik>

        {/* Login link — inside the card, no separate widget */}
        <div className="rp-footer">
          Have an account?{' '}
          <Link to={R.login} className="rp-link rp-link-bold">Log in</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
