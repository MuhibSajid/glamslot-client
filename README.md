# GlamSlot

**Book Your Glow, Pick Your Slot.** GlamSlot is a salon appointment booking web app. Customers browse services and request appointments, the salon admin confirms them, and customers pay with Stripe.

## Links

| | |
|---|---|
| Live site | https://glamslot-client.vercel.app |
| Client repository | https://github.com/MuhibSajid/glamslot-client |
| Server repository | https://github.com/MuhibSajid/glamslot-server |

Admin login details are provided in the assignment submission.

## Features

**Public**
- Home page with a hero banner, featured services (active only), service categories, "Why choose GlamSlot" and testimonials
- Browse Services with search by name, category filter and price sorting
- Sign up (name, email, password rules, profile image upload or URL) and sign in, plus Google login

**Customer**
- Service details and appointment request form (date, time slot, optional message)
- Dashboard overview, My Appointments (cancel pending requests, pay for confirmed ones) and My Profile
- Stripe Checkout with payment success and cancel pages

**Admin**
- Overview statistics
- Manage Services: add, update, delete, active/inactive, image upload
- Manage Appointments: confirm or cancel
- Manage Users: block and unblock
- Transactions (read-only) and My Profile

**General**
- Role-based dashboards (a customer cannot open admin pages and the other way round)
- Loading skeletons, empty states, error pages and toast notifications
- Fully responsive for mobile, tablet and desktop
- Login persists after a page refresh

## Appointment and Payment Flow

1. A customer requests an appointment (status **Pending**, payment **Unpaid**)
2. The admin confirms it
3. The customer clicks **Pay Now** and completes Stripe Checkout
4. After a verified Stripe webhook on the server, the payment becomes **Paid** and a transaction is saved

## Tech Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Base UI), Better Auth client, React Hook Form, Zod, Sonner, Lucide icons, date-fns. Deployed on Vercel.

The backend (Express, MongoDB, Better Auth, Stripe, ImgBB) lives in the [server repository](https://github.com/MuhibSajid/glamslot-server).

## Installation

Requires **Node.js 20 or newer**.

```bash
git clone https://github.com/MuhibSajid/glamslot-client.git
cd glamslot-client
npm install
```

## Environment Variables

Create a `.env.local` file in the project root (it is git-ignored):

```
NEXT_PUBLIC_API_URL
NEXT_PUBLIC_AUTH_URL
```

Both should point to the running GlamSlot server (for local development, `http://localhost:5000`). No secret keys are used in the client.

## Run Locally

Start the [server](https://github.com/MuhibSajid/glamslot-server) first, then:

```bash
npm run dev
```

Open `http://localhost:3000`.

```bash
npm run build   # production build
npm start       # run the production build
npm run lint    # lint the code
```

## Folder Structure

```
app/
  page.tsx                 Home
  services/                Browse services and service details
  signin/, signup/         Authentication pages
  dashboard/               Customer dashboard
  admin/                   Admin dashboard
components/
  auth/                    Sign-in and sign-up forms
  dashboard/               Sidebar, top bar and navigation
  ui/                      shadcn/ui components
lib/
  api.ts                   API helper
  auth-client.ts           Better Auth client
  types.ts                 Shared types
```

## Test Payment

Stripe runs in test mode. Use card number `4242 4242 4242 4242`, any future expiry date and any CVC.

## License

MIT