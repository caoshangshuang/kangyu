import Link from "next/link";
import type { ReactNode } from "react";

const VARIANTS = {
  primary: "grad-brand text-white shadow-card hover:opacity-95 active:translate-y-px",
  secondary: "border border-primary-500 bg-white text-primary-700 hover:bg-primary-50",
} as const;

export default function Button({
  href,
  variant = "primary",
  children,
  className = "",
}: {
  href?: string;
  variant?: keyof typeof VARIANTS;
  children: ReactNode;
  className?: string;
}) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all ${VARIANTS[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return <button className={cls}>{children}</button>;
}
