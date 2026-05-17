import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'light' | 'dark';
}

export const Button: React.FC<ButtonProps> = ({ label, variant = 'primary', className = '', ...rest }) => {
  const variantClass = {
    primary: 'btn btn-primary',
    secondary: 'btn btn-outline-secondary',
    outline: 'btn btn-outline-light',
    light: 'btn btn-light',
    dark: 'btn btn-dark',
  }[variant];

  return (
    <button type="button" className={`${variantClass} ${className}`} {...rest}>
      {label}
    </button>
  );
};
