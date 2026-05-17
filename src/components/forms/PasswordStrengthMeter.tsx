import React, { useMemo } from 'react';

interface Props {
  password: string;
}

// Score 0-4 based on password complexity
const calcStrength = (pw: string): number => {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8)              score++;
  if (/[A-Z]/.test(pw))           score++;
  if (/[0-9]/.test(pw))           score++;
  if (/[^a-zA-Z0-9]/.test(pw))   score++;
  return score;
};

const LEVELS = [
  { label: 'Weak',      color: '#ed4956', pct: 25  },
  { label: 'Fair',      color: '#fd8d3c', pct: 50  },
  { label: 'Good',      color: '#fcba03', pct: 75  },
  { label: 'Strong',    color: '#56cd8a', pct: 100 },
];

const PasswordStrengthMeter: React.FC<Props> = ({ password }) => {
  const score = useMemo(() => calcStrength(password), [password]);

  if (!password) return null;

  const level = LEVELS[score - 1] ?? LEVELS[0];

  return (
    <div className="mb-1" style={{ marginTop: 4 }}>
      {/* Bar track */}
      <div style={{ height: 3, background: 'var(--ig-border)', borderRadius: 2, overflow: 'hidden' }}>
        <div
          className="pw-strength-bar"
          style={{ width: `${level.pct}%`, background: level.color }}
        />
      </div>
      {/* Label */}
      <p
        className="pw-strength-label mb-0"
        style={{ color: level.color, textAlign: 'right', marginTop: 2 }}
      >
        {level.label}
      </p>
    </div>
  );
};

export default PasswordStrengthMeter;
