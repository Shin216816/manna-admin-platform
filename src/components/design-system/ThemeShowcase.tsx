import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import Card from './Card';
import Button from './Button';
import Input from './Input';
import StatusBadge from './StatusBadge';
import ThemeToggle from './ThemeToggle';
import { 
  SunIcon, 
  MoonIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const ThemeShowcase: React.FC = () => {
  const { theme, isDark } = useTheme();

  return (
    <div className="space-y-8 p-6">
      {/* Theme Toggle Showcase */}
      <Card variant="elevated" padding="lg">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Theme System Showcase
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Current theme: <span className="font-semibold text-primary-600 dark:text-primary-400">{theme}</span> 
                {isDark ? ' (Dark Mode)' : ' (Light Mode)'}
              </p>
            </div>
            <ThemeToggle size="lg" variant="switch" showLabel />
          </div>

          {/* Theme Toggle Variants */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Theme Toggle Variants</h3>
            <div className="flex flex-wrap gap-4">
              <ThemeToggle size="sm" variant="button" />
              <ThemeToggle size="md" variant="button" />
              <ThemeToggle size="lg" variant="button" />
              <ThemeToggle size="md" variant="switch" showLabel />
              <ThemeToggle size="md" variant="dropdown" />
            </div>
          </div>
        </div>
      </Card>

      {/* Color Palette */}
      <Card variant="elevated" padding="lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Color Palette</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Primary Colors */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Primary</h4>
            <div className="space-y-1">
              <div className="h-8 bg-primary-500 rounded flex items-center justify-center text-white text-xs font-medium">500</div>
              <div className="h-6 bg-primary-300 rounded flex items-center justify-center text-primary-900 text-xs">300</div>
              <div className="h-6 bg-primary-700 rounded flex items-center justify-center text-white text-xs">700</div>
            </div>
          </div>

          {/* Success Colors */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Success</h4>
            <div className="space-y-1">
              <div className="h-8 bg-success-500 rounded flex items-center justify-center text-white text-xs font-medium">500</div>
              <div className="h-6 bg-success-300 rounded flex items-center justify-center text-success-900 text-xs">300</div>
              <div className="h-6 bg-success-700 rounded flex items-center justify-center text-white text-xs">700</div>
            </div>
          </div>

          {/* Warning Colors */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Warning</h4>
            <div className="space-y-1">
              <div className="h-8 bg-warning-500 rounded flex items-center justify-center text-white text-xs font-medium">500</div>
              <div className="h-6 bg-warning-300 rounded flex items-center justify-center text-warning-900 text-xs">300</div>
              <div className="h-6 bg-warning-700 rounded flex items-center justify-center text-white text-xs">700</div>
            </div>
          </div>

          {/* Error Colors */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Error</h4>
            <div className="space-y-1">
              <div className="h-8 bg-error-500 rounded flex items-center justify-center text-white text-xs font-medium">500</div>
              <div className="h-6 bg-error-300 rounded flex items-center justify-center text-error-900 text-xs">300</div>
              <div className="h-6 bg-error-700 rounded flex items-center justify-center text-white text-xs">700</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Component Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Buttons */}
        <Card variant="elevated" padding="lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Buttons</h3>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="success">Success</Button>
              <Button variant="warning">Warning</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary">Small</Button>
              <Button size="md" variant="primary">Medium</Button>
              <Button size="lg" variant="primary">Large</Button>
              <Button size="xl" variant="primary">Extra Large</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" loading>Loading</Button>
              <Button variant="primary" disabled>Disabled</Button>
            </div>
          </div>
        </Card>

        {/* Status Badges */}
        <Card variant="elevated" padding="lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Status Badges</h3>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="active" />
              <StatusBadge status="pending" />
              <StatusBadge status="failed" />
              <StatusBadge status="info" />
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="active" variant="dot" />
              <StatusBadge status="pending" variant="dot" />
              <StatusBadge status="failed" variant="dot" />
              <StatusBadge status="info" variant="dot" />
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="active" variant="icon" />
              <StatusBadge status="pending" variant="icon" />
              <StatusBadge status="failed" variant="icon" />
              <StatusBadge status="info" variant="icon" />
            </div>
          </div>
        </Card>

        {/* Inputs */}
        <Card variant="elevated" padding="lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Inputs</h3>
          <div className="space-y-4">
            <Input 
              label="Default Input" 
              placeholder="Enter text..." 
            />
            <Input 
              label="Filled Input" 
              variant="filled" 
              placeholder="Enter text..." 
            />
            <Input 
              label="Outlined Input" 
              variant="outlined" 
              placeholder="Enter text..." 
            />
            <Input 
              label="Input with Error" 
              error="This field is required" 
              placeholder="Enter text..." 
            />
            <Input 
              label="Input with Helper Text" 
              helperText="This is helpful information" 
              placeholder="Enter text..." 
            />
          </div>
        </Card>

        {/* Cards */}
        <Card variant="elevated" padding="lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Cards</h3>
          <div className="space-y-4">
            <Card variant="default" padding="md">
              <p className="text-gray-600 dark:text-gray-400">Default Card</p>
            </Card>
            <Card variant="elevated" padding="md">
              <p className="text-gray-600 dark:text-gray-400">Elevated Card</p>
            </Card>
            <Card variant="outlined" padding="md">
              <p className="text-gray-600 dark:text-gray-400">Outlined Card</p>
            </Card>
            <Card variant="filled" padding="md">
              <p className="text-gray-600 dark:text-gray-400">Filled Card</p>
            </Card>
          </div>
        </Card>
      </div>

      {/* Responsive Design Demo */}
      <Card variant="elevated" padding="lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Responsive Design</h3>
        <div className="space-y-4">
          <div className="grid-responsive-4">
            <Card variant="default" padding="md" className="text-center">
              <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">1</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Responsive Grid</p>
            </Card>
            <Card variant="default" padding="md" className="text-center">
              <div className="text-2xl font-bold text-success-600 dark:text-success-400">2</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Auto Layout</p>
            </Card>
            <Card variant="default" padding="md" className="text-center">
              <div className="text-2xl font-bold text-warning-600 dark:text-warning-400">3</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Mobile First</p>
            </Card>
            <Card variant="default" padding="md" className="text-center">
              <div className="text-2xl font-bold text-error-600 dark:text-error-400">4</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Breakpoints</p>
            </Card>
          </div>
          
          <div className="text-responsive-base text-gray-600 dark:text-gray-400">
            This text automatically adjusts its size based on screen size using responsive utilities.
          </div>
        </div>
      </Card>

      {/* Animation Demo */}
      <Card variant="elevated" padding="lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Animations</h3>
        <div className="flex flex-wrap gap-4">
          <div className="animate-fade-in p-4 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
            <p className="text-primary-800 dark:text-primary-200">Fade In</p>
          </div>
          <div className="animate-slide-in p-4 bg-success-100 dark:bg-success-900/20 rounded-lg">
            <p className="text-success-800 dark:text-success-200">Slide In</p>
          </div>
          <div className="animate-bounce-gentle p-4 bg-warning-100 dark:bg-warning-900/20 rounded-lg">
            <p className="text-warning-800 dark:text-warning-200">Bounce Gentle</p>
          </div>
          <div className="animate-pulse-slow p-4 bg-error-100 dark:bg-error-900/20 rounded-lg">
            <p className="text-error-800 dark:text-error-200">Pulse Slow</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ThemeShowcase;
