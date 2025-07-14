# Deal Registration App

A modern deal registration application built with Next.js and Supabase.

## Features

- **Authentication System**: Complete user authentication with login, signup, and password reset
- **Next.js 15**: Built with the latest Next.js App Router
- **Supabase Integration**: Full-stack backend with authentication and database
- **TypeScript**: Type-safe development experience
- **Tailwind CSS**: Modern styling with utility-first CSS
- **shadcn/ui Components**: High-quality, accessible UI components
- **Dark/Light Theme**: Built-in theme switching
- **Responsive Design**: Mobile-first responsive layout
- **Protected Routes**: Middleware-based route protection

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Styling**: Tailwind CSS, shadcn/ui
- **Authentication**: Supabase Auth with cookie-based sessions
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase account and project

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/drewbrogers2025/deal-reg-app.git
   cd deal-reg-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   ├── protected/         # Protected routes
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
│   ├── ui/               # shadcn/ui components
│   └── auth-button.tsx   # Authentication components
├── lib/                  # Utility functions
│   └── supabase/         # Supabase client configuration
└── middleware.ts         # Route protection middleware
```

## Development

This project uses:
- **ESLint** for code linting
- **TypeScript** for type checking
- **Tailwind CSS** for styling
- **Supabase** for backend services

## Deployment

Deploy to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/drewbrogers2025/deal-reg-app)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is private and proprietary.
