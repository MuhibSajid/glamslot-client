'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldError, GoogleButton, OrDivider } from '@/components/auth/auth-shell'
import { authClient } from '@/lib/auth-client'

const dashboardPathFor = (role?: string | null) => (role === 'admin' ? '/dashboard/admin' : '/dashboard/customer')

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SignInForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next: typeof errors = {}
    if (!email.trim()) next.email = 'Email is required.'
    else if (!emailPattern.test(email)) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Password is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setSubmitting(true)
    const { data, error } = await authClient.signIn.email({ email: email.trim(), password })
    if (error) {
      toast.error(error.message || 'Invalid email or password')
      setSubmitting(false)
      return
    }
    const user = data?.user as { name?: string; role?: string } | undefined
    toast.success(`Welcome back${user?.name ? ', ' + user.name.split(' ')[0] : ''}!`)
    router.push(dashboardPathFor(user?.role))
    router.refresh()
  }

  const handleGoogle = async () => {
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}/dashboard/customer`,
    })
    if (error) toast.error(error.message || 'Google sign-in is not available yet')
  }

  return (
    <div className="flex flex-col gap-6">
      <GoogleButton onClick={handleGoogle} label="Continue with Google" />
      <OrDivider />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'signin-email-error' : undefined}
            className="h-11 rounded-lg bg-background"
          />
          <FieldError id="signin-email-error" message={errors.email} />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="signin-password">Password</Label>
            <button
              type="button"
              onClick={() => toast.info('Password reset link sent (demo)')}
              className="text-sm font-medium text-primary hover:text-accent"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'signin-password-error' : undefined}
              className="h-11 rounded-lg bg-background pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-primary"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError id="signin-password-error" message={errors.password} />
        </div>
        <Button type="submit" disabled={submitting} className="h-11 rounded-lg text-base">
          {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitting ? 'Signing in…' : 'Sign In'}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {'New to GlamSlot? '}
        <Link href="/signup" className="font-semibold text-primary hover:text-accent">
          Create an account
        </Link>
      </p>
    </div>
  )
}