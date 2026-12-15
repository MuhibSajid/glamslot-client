import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { SignUpForm } from '@/components/auth/signup-form'

export const metadata: Metadata = {
  title: 'Sign Up',
  description: 'Create a free GlamSlot account to request salon appointments.',
}

export default function SignUpPage() {
  return (
    <AuthShell title="Create your account" description="Join GlamSlot and book your next glow in seconds.">
      <SignUpForm />
    </AuthShell>
  )
}