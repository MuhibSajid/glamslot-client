import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { SignInForm } from '@/components/auth/signin-form'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to GlamSlot to manage your salon appointments.',
}

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back" description="Sign in to book and manage your salon appointments.">
      <SignInForm />
    </AuthShell>
  )
}