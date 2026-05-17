import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  field?: { name: string; value: any; onChange: any; onBlur: any };
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', field, ...rest }) => {
  const inputProps = field ? { ...field, ...rest } : rest;

  return (
    <div className="mb-3">
      <label className="form-label visually-hidden" htmlFor={rest.id || rest.name}>
        {label}
      </label>
      <input className={`form-control shadow-none ${error ? 'is-invalid' : ''} ${className}`} {...inputProps} />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
};
