---
name: react-patterns
description: Patrones React aprobados para componentes accesibles y del design system
used-by: dev-agent
---

## Componente base accesible

\`\`\`tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  onClick,
  ariaLabel,
}: ButtonProps) => (
  <button
    className={`btn btn--${variant} btn--${size}`}
    disabled={disabled || loading}
    onClick={onClick}
    aria-label={ariaLabel}
    aria-busy={loading}
  >
    {loading ? <span aria-hidden="true">...</span> : children}
  </button>
);
\`\`\`

## Focus visible

\`\`\`css
:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
/* Nunca usar :focus sin :focus-visible en componentes interactivos */
\`\`\`

## Error boundary

\`\`\`tsx
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
\`\`\`

## Reglas

- Props tipadas siempre con TypeScript
- Sin valores hardcodeados — solo tokens via CSS custom properties
- Estados de loading con aria-busy
- Modales: focus-trap + devolver foco al trigger al cerrar
