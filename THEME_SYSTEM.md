# 🎨 Manna Admin Theme System

A comprehensive, modern theme system built with React, TypeScript, and Tailwind CSS that provides seamless dark/light mode switching with responsive design and accessibility features.

## ✨ Features

### 🌓 Theme Management
- **Two Theme Modes**: Light and Dark
- **Persistent Storage**: Theme preference saved to localStorage
- **Simple Toggle**: Easy switching between light and dark modes
- **Smooth Transitions**: Beautiful animations when switching themes

### 🎨 Design System
- **Custom Color Palette**: Primary, secondary, accent, success, warning, and error colors
- **Consistent Spacing**: Responsive spacing utilities for all screen sizes
- **Typography**: Inter font family with responsive text sizing
- **Shadows & Effects**: Soft shadows, glow effects, and glass morphism
- **Animations**: Fade, slide, bounce, and pulse animations

### 📱 Responsive Design
- **Mobile-First**: Optimized for all device sizes
- **Breakpoint System**: sm, md, lg, xl responsive utilities
- **Grid System**: Responsive grid layouts (2, 3, 4 columns)
- **Safe Areas**: Support for mobile safe areas
- **Touch-Friendly**: Optimized for touch interactions

### ♿ Accessibility
- **High Contrast**: Support for high contrast mode
- **Reduced Motion**: Respects user's motion preferences
- **Focus Management**: Clear focus indicators
- **Screen Reader**: Proper ARIA labels and semantic HTML
- **Keyboard Navigation**: Full keyboard accessibility

## 🚀 Quick Start

### 1. Theme Provider Setup

Wrap your app with the ThemeProvider:

```tsx
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <YourApp />
    </ThemeProvider>
  );
}
```

### 2. Using the Theme Hook

```tsx
import { useTheme } from './contexts/ThemeContext';

function MyComponent() {
  const { theme, isDark, setTheme, toggleTheme } = useTheme();
  
  return (
    <div>
      <p>Current theme: {theme}</p>
      <p>Is dark mode: {isDark ? 'Yes' : 'No'}</p>
      <button onClick={toggleTheme}>Toggle Theme</button>
    </div>
  );
}
```

### 3. Theme Toggle Component

```tsx
import ThemeToggle from './components/design-system/ThemeToggle';

// Button variant (default)
<ThemeToggle size="md" variant="button" />

// Switch variant with label
<ThemeToggle size="md" variant="switch" showLabel />

// Dropdown variant
<ThemeToggle size="md" variant="dropdown" />
```

## 🎨 Design System Components

### Button Component
```tsx
<Button variant="primary" size="md" loading={false}>
  Click me
</Button>
```

**Variants**: `primary`, `secondary`, `success`, `warning`, `danger`, `ghost`
**Sizes**: `sm`, `md`, `lg`, `xl`

### Card Component
```tsx
<Card variant="elevated" padding="lg" hover>
  <p>Card content</p>
</Card>
```

**Variants**: `default`, `elevated`, `outlined`, `filled`
**Padding**: `none`, `sm`, `md`, `lg`, `xl`

### Input Component
```tsx
<Input 
  label="Email" 
  variant="default" 
  size="md"
  error="Invalid email"
  helperText="Enter your email address"
/>
```

**Variants**: `default`, `filled`, `outlined`
**Sizes**: `sm`, `md`, `lg`

### StatusBadge Component
```tsx
<StatusBadge status="active" variant="dot" size="md" />
```

**Statuses**: `active`, `pending`, `failed`, `info`
**Variants**: `default`, `dot`, `icon`
**Sizes**: `sm`, `md`, `lg`

## 🎨 Color System

### Primary Colors
- `primary-50` to `primary-950`: Blue-based primary colors
- Used for main actions, links, and highlights

### Semantic Colors
- **Success**: `success-50` to `success-950` (Green)
- **Warning**: `warning-50` to `warning-950` (Yellow/Orange)
- **Error**: `error-50` to `error-950` (Red)
- **Accent**: `accent-50` to `accent-950` (Purple)

### Neutral Colors
- **Gray**: `gray-50` to `gray-950` (Neutral grays)
- **Secondary**: `secondary-50` to `secondary-950` (Slate grays)

## 📱 Responsive Utilities

### Text Responsive
```css
.text-responsive-xs    /* text-xs sm:text-sm */
.text-responsive-sm    /* text-sm sm:text-base */
.text-responsive-base  /* text-base sm:text-lg */
.text-responsive-lg    /* text-lg sm:text-xl */
.text-responsive-xl    /* text-xl sm:text-2xl */
.text-responsive-2xl   /* text-2xl sm:text-3xl */
.text-responsive-3xl   /* text-3xl sm:text-4xl */
```

### Spacing Responsive
```css
.p-responsive     /* p-4 sm:p-6 lg:p-8 */
.px-responsive    /* px-4 sm:px-6 lg:px-8 */
.py-responsive    /* py-4 sm:py-6 lg:py-8 */
.space-responsive /* space-y-4 sm:space-y-6 lg:space-y-8 */
```

### Grid Responsive
```css
.grid-responsive     /* 1 col sm:2 lg:3 xl:4 */
.grid-responsive-2   /* 1 col sm:2 */
.grid-responsive-3   /* 1 col sm:2 lg:3 */
.grid-responsive-4   /* 1 col sm:2 lg:4 */
```

## 🎭 Animation Utilities

### Built-in Animations
```css
.animate-fade-in        /* Fade in animation */
.animate-slide-in       /* Slide in from top */
.animate-bounce-gentle  /* Gentle bounce */
.animate-pulse-slow     /* Slow pulse */
.animate-spin-slow      /* Slow spin */
```

### Custom Effects
```css
.glass-effect    /* Glass morphism effect */
.gradient-text   /* Gradient text effect */
.card-hover      /* Card hover animations */
.button-glow     /* Button glow effect */
```

## 🔧 Customization

### Tailwind Config
The theme system extends Tailwind with custom colors, animations, and utilities:

```js
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { /* Custom primary colors */ },
        success: { /* Custom success colors */ },
        // ... more colors
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        // ... more animations
      }
    }
  }
}
```

### CSS Custom Properties
You can override theme colors using CSS custom properties:

```css
:root {
  --color-primary-500: #your-color;
  --color-primary-600: #your-darker-color;
}
```

## 📱 Mobile Optimizations

### Safe Areas
```css
.safe-top     /* padding-top: env(safe-area-inset-top) */
.safe-bottom  /* padding-bottom: env(safe-area-inset-bottom) */
.safe-left    /* padding-left: env(safe-area-inset-left) */
.safe-right   /* padding-right: env(safe-area-inset-right) */
```

### Touch Interactions
- Minimum 44px touch targets
- Hover states work on touch devices
- Smooth scrolling and momentum
- Optimized for thumb navigation

## ♿ Accessibility Features

### High Contrast Support
```css
@media (prefers-contrast: high) {
  .high-contrast {
    @apply border-2 border-gray-900 dark:border-gray-100;
  }
}
```

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  .motion-reduce {
    @apply transition-none;
  }
}
```

### Focus Management
- Visible focus indicators
- Logical tab order
- Skip links for keyboard navigation
- ARIA labels and descriptions

## 🎯 Best Practices

### 1. Theme-Aware Components
Always use theme-aware classes:
```tsx
// ✅ Good
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">

// ❌ Bad
<div className="bg-white text-gray-900">
```

### 2. Responsive Design
Use responsive utilities for better mobile experience:
```tsx
// ✅ Good
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">

// ❌ Bad
<div className="grid grid-cols-3">
```

### 3. Semantic Colors
Use semantic colors for better meaning:
```tsx
// ✅ Good
<Button variant="success">Save</Button>
<StatusBadge status="active" />

// ❌ Bad
<Button className="bg-green-500">Save</Button>
```

### 4. Animation Performance
Use CSS transforms for better performance:
```tsx
// ✅ Good
<div className="hover:scale-105 transition-transform">

// ❌ Bad
<div className="hover:scale-105 transition-all">
```

## 🚀 Performance

### Optimizations
- **CSS Purging**: Unused styles are automatically removed
- **Critical CSS**: Above-the-fold styles are inlined
- **Lazy Loading**: Components load only when needed
- **Tree Shaking**: Unused code is eliminated

### Bundle Size
- **Theme System**: ~15KB gzipped
- **Design Components**: ~8KB gzipped
- **Total Overhead**: ~23KB gzipped

## 🔄 Migration Guide

### From Old Theme System
1. Replace `useState` theme management with `useTheme` hook
2. Update class names to use new color system
3. Replace custom theme toggles with `ThemeToggle` component
4. Update responsive classes to use new utilities

### Breaking Changes
- Color names changed from `indigo-*` to `primary-*`
- Some animation classes renamed
- Responsive utilities consolidated

## 📚 Examples

### Complete Theme Showcase
See `src/components/design-system/ThemeShowcase.tsx` for a complete example of all theme features.

### Real-world Usage
Check the `EnhancedLayout.tsx` component for production usage examples.

## 🤝 Contributing

When adding new components or features:

1. Follow the existing color system
2. Add dark mode support
3. Include responsive design
4. Add accessibility features
5. Update documentation

## 📄 License

This theme system is part of the Manna Admin project and follows the same license terms.
