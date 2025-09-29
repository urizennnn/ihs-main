
'use client';

import { useTheme } from '@/lib/ThemeContext';

interface DarkModeWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export default function DarkModeWrapper({ children, className = '' }: DarkModeWrapperProps) {
  const { isDark } = useTheme();
  
  return (
    <div className={`${className} transition-colors duration-300 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {children}
    </div>
  );
}
