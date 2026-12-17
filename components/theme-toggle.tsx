'use client'

import { Moon, Sun } from 'lucide-react'
import { toggleTheme } from '@/lib/theme'

// The sun/moon icon swap is done in CSS (.dark .theme-toggle), so there is no hydration flicker.
export function ThemeToggle() {
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
    >
      <Sun className="icon-sun" aria-hidden="true" />
      <Moon className="icon-moon" aria-hidden="true" />
    </button>
  )
}