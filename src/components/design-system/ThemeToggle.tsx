import React from 'react';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../contexts/ThemeContext';

interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'button' | 'switch' | 'dropdown';
  showLabel?: boolean;
  className?: string;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({
  size = 'md',
  variant = 'button',
  showLabel = false,
  className = '',
}) => {
  const { theme, isDark, toggleTheme } = useTheme();

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const getThemeIcon = () => {
    return isDark ? <SunIcon className={iconSizes[size]} /> : <MoonIcon className={iconSizes[size]} />;
  };

  const getThemeLabel = () => {
    return isDark ? 'Dark' : 'Light';
  };

  if (variant === 'switch') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        {showLabel && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Theme
          </span>
        )}
        <button
          onClick={toggleTheme}
          className={`
            relative inline-flex items-center justify-center rounded-full transition-all duration-300 ease-in-out
            ${sizeClasses[size]}
            ${isDark 
              ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-600'
            }
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
            dark:focus:ring-offset-gray-800
            shadow-soft hover:shadow-glow
          `}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
        >
          {getThemeIcon()}
        </button>
        {showLabel && (
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {getThemeLabel()}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'dropdown') {
    return (
      <div className={`relative ${className}`}>
        <button
          onClick={toggleTheme}
          className={`
            flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200
            bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
            hover:bg-gray-50 dark:hover:bg-gray-700
            focus:outline-none focus:ring-2 focus:ring-primary-500
            shadow-soft hover:shadow-soft-lg
          `}
          aria-label="Theme selector"
        >
          {getThemeIcon()}
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {getThemeLabel()}
          </span>
        </button>
      </div>
    );
  }

  // Default button variant
  return (
    <button
      onClick={toggleTheme}
      className={`
        relative inline-flex items-center justify-center rounded-lg transition-all duration-300 ease-in-out
        ${sizeClasses[size]}
        ${isDark 
          ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400 hover:text-yellow-300' 
          : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-700'
        }
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
        dark:focus:ring-offset-gray-800
        shadow-soft hover:shadow-glow
        group
        ${className}
      `}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
    >
      <div className="relative">
        {getThemeIcon()}
        {/* Subtle animation indicator */}
        <div className={`
          absolute inset-0 rounded-lg transition-opacity duration-300
          ${isDark ? 'opacity-0' : 'opacity-20'}
          bg-gradient-to-r from-yellow-400 to-orange-400
        `} />
      </div>
      
      {/* Tooltip */}
      <div className={`
        absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1
        bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded
        opacity-0 group-hover:opacity-100 transition-opacity duration-200
        pointer-events-none whitespace-nowrap
      `}>
        {getThemeLabel()} Mode
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-900 dark:border-t-gray-100" />
      </div>
    </button>
  );
};

export default ThemeToggle;
