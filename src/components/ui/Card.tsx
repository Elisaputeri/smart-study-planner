import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const Card = ({ children, className, ...props }: CardProps) => (
  <div className={cn("glass-card p-6", className)} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ children, className }: CardProps) => (
  <div className={cn("mb-4", className)}>
    {children}
  </div>
);

export const CardTitle = ({ children, className }: CardProps) => (
  <h3 className={cn("text-xl font-semibold text-slate-800", className)}>
    {children}
  </h3>
);

export const CardContent = ({ children, className }: CardProps) => (
  <div className={className}>
    {children}
  </div>
);

