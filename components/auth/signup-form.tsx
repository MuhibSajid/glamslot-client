'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Check, Eye, EyeOff, ImagePlus, Link2, Loader2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { FieldError, GoogleButton, OrDivider } from '@/components/auth/auth-shell'
import { authClient } from '@/lib/auth-client'
import { uploadImage } from '@/lib/upload'
import { cn } from '@/lib/utils'

// Public sign-up always creates a customer, so they land on the customer dashboard.
const AFTER_SIGNUP_PATH = '/dashboard'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const passwordRules = [
  { label: 'At least 6 characters', test: (p: string) => p.length >= 6 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
]

type Errors = { name?: string; email?: string; password?: string; image?: string }

export function SignUpForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload')
  const [imageUrl, setImageUrl] = useState('')
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const preview = imageMode === 'upload' ? filePreview : /^https?:\/\//.test(imageUrl) ? imageUrl : null

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    if (!picked) return
    if (!picked.type.startsWith('image/')) {
      setErrors((p) => ({ ...p, image: 'Please upload an image file.' }))
      return
    }
    if (picked.size > 2 * 1024 * 1024) {
      setErrors((p) => ({ ...p, image: 'Image must be smaller than 2 MB.' }))
      return
    }
    if (filePreview) URL.revokeObjectURL(filePreview)
    setFile(picked)
    setFilePreview(URL.createObjectURL(picked))
    setErrors((p) => ({ ...p, image: undefined }))
  }

  const validate = () => {
    const next: Errors = {}
    if (!name.trim()) next.name = 'Full name is required.'
    else if (name.trim().length < 2) next.name = 'Name must be at least 2 characters.'
    if (!email.trim()) next.email = 'Email is required.'
    else if (!emailPattern.test(email)) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Password is required.'
    else if (!passwordRules.every((r) => r.test(password))) next.password = 'Password does not meet all the rules below.'
    if (imageMode === 'url' && imageUrl && !/^https?:\/\/.+/.test(imageUrl)) next.image = 'Enter a valid image URL starting with http(s)://'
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
    const { error } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: imageMode === 'url' && imageUrl ? imageUrl : undefined,
    })
    if (error) {
      toast.error(error.message || 'Could not create the account')
      setSubmitting(false)
      return
    }
    // Upload mode: send the file after sign-up (user is now signed in), then save the URL on the profile
    if (imageMode === 'upload' && file) {
      try {
        const url = await uploadImage(file)
        await authClient.updateUser({ image: url })
      } catch {
        toast.message('Account created, but the profile image could not be uploaded. You can add it later from My Profile.')
      }
    }
    toast.success('Account created!', { description: `Welcome to GlamSlot, ${name.trim().split(' ')[0]}.` })
    router.push(AFTER_SIGNUP_PATH)
    router.refresh()
  }

  const handleGoogle = async () => {
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}${AFTER_SIGNUP_PATH}`,
    })
    if (error) toast.error(error.message || 'Google sign-up is not available yet')
  }

  return (
    <div className="flex flex-col gap-6">
      <GoogleButton onClick={handleGoogle} label="Continue with Google" />
      <OrDivider />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="signup-name">Full name</Label>
          <Input
            id="signup-name"
            autoComplete="name"
            placeholder="Jane Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'signup-name-error' : undefined}
            className="h-11 rounded-lg bg-background"
          />
          <FieldError id="signup-name-error" message={errors.name} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            className="h-11 rounded-lg bg-background"
          />
          <FieldError id="signup-email-error" message={errors.email} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="signup-password">Password</Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby="signup-password-rules"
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
          <FieldError id="signup-password-error" message={errors.password} />
          <ul id="signup-password-rules" className="flex flex-col gap-1.5 rounded-lg bg-secondary/60 p-3">
            {passwordRules.map((rule) => {
              const ok = rule.test(password)
              return (
                <li
                  key={rule.label}
                  className={cn('flex items-center gap-2 text-xs', ok ? 'text-success' : 'text-muted-foreground')}
                >
                  {ok ? <Check className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
                  {rule.label}
                  <span className="sr-only">{ok ? '(met)' : '(not met)'}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              Profile image <span className="font-normal text-muted-foreground">(optional)</span>
            </span>
            <div className="flex rounded-lg bg-muted p-0.5 text-xs" role="group" aria-label="Profile image source">
              {(['upload', 'url'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={imageMode === mode}
                  onClick={() => {
                    setImageMode(mode)
                    setErrors((p) => ({ ...p, image: undefined }))
                  }}
                  className={cn(
                    'rounded-md px-2.5 py-1 font-medium',
                    imageMode === mode ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground',
                  )}
                >
                  {mode === 'upload' ? 'Upload' : 'Image URL'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              {preview && <AvatarImage src={preview} alt="Profile preview" />}
              <AvatarFallback className="bg-secondary text-primary">
                <ImagePlus className="size-5" aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
            {imageMode === 'upload' ? (
              <label
                htmlFor="signup-image"
                className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-background text-sm font-medium text-primary hover:border-accent focus-within:ring-3 focus-within:ring-ring/50"
              >
                <ImagePlus className="size-4" aria-hidden="true" />
                {filePreview ? 'Change image' : 'Choose an image'}
                <input id="signup-image" type="file" accept="image/*" onChange={handleFile} className="sr-only" />
              </label>
            ) : (
              <div className="relative flex-1">
                <label htmlFor="signup-image-url" className="sr-only">
                  Profile image URL
                </label>
                <Link2
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="signup-image-url"
                  type="url"
                  placeholder="https://example.com/me.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  aria-invalid={!!errors.image}
                  className="h-11 rounded-lg bg-background pl-9"
                />
              </div>
            )}
          </div>
          <FieldError id="signup-image-error" message={errors.image} />
        </div>

        <Button type="submit" disabled={submitting} className="h-11 rounded-lg text-base">
          {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
          {submitting ? 'Creating account…' : 'Create Account'}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {'Already have an account? '}
        <Link href="/signin" className="font-semibold text-primary hover:text-accent">
          Sign in
        </Link>
      </p>
    </div>
  )
}