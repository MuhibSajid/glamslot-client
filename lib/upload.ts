import { authClient } from '@/lib/auth-client'

// Gets a JWT from Better Auth (GET /api/auth/token), then POSTs the file to /api/upload (field "image").
export async function uploadImage(file: File): Promise<string> {
  const { data } = await authClient.$fetch<{ token: string }>('/token')
  if (!data?.token) throw new Error('Not signed in')
  const body = new FormData()
  body.append('image', file)
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${data.token}` },
    body,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json.url) throw new Error(json.message ?? 'Image upload failed')
  return json.url as string
}