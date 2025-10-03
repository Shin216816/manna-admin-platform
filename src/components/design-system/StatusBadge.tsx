import React from 'react';
import { clsx } from 'clsx';

export interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'dot' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  variant = 'default',
  size = 'md',
  className,
  children
}) => {
  const getStatusConfig = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    
    switch (normalizedStatus) {
      case 'active':
      case 'completed':
      case 'approved':
      case 'success':
      case 'online':
      case 'healthy':
        return {
          color: 'green',
          text: 'Active',
          icon: '✓'
        };
      
      case 'inactive':
      case 'pending':
      case 'waiting':
      case 'warning':
        return {
          color: 'yellow',
          text: 'Pending',
          icon: '⏳'
        };
      
      case 'failed':
      case 'rejected':
      case 'error':
      case 'offline':
      case 'critical':
        return {
          color: 'red',
          text: 'Failed',
          icon: '✗'
        };
      
      case 'info':
      case 'processing':
        return {
          color: 'blue',
          text: 'Processing',
          icon: 'ℹ'
        };
      
      default:
        return {
          color: 'gray',
          text: status,
          icon: '•'
        };
    }
  };

  const config = getStatusConfig(status);
  
  const baseClasses = 'inline-flex items-center font-medium rounded-full';
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
  };

  const colorClasses: Record<string, string> = {
    green: 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400',
    yellow: 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-400',
    red: 'bg-error-100 text-error-800 dark:bg-error-900/20 dark:text-error-400',
    blue: 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  };

  const variantClasses = {
    default: '',
    dot: 'flex items-center',
    icon: 'flex items-center',
  };

  const classes = clsx(
    baseClasses,
    sizeClasses[size],
    colorClasses[config.color],
    variantClasses[variant],
    className
  );

  if (variant === 'dot') {
    return (
      <span className={classes}>
        <span className={`w-2 h-2 rounded-full mr-1.5 bg-current`} />
        {config.text}
      </span>
    );
  }

  if (variant === 'icon') {
    return (
      <span className={classes}>
        <span className="mr-1">{config.icon}</span>
        {config.text}
      </span>
    );
  }

  return (
    <span className={classes}>
      {children || config.text}
    </span>
  );
};

export default StatusBadge;
