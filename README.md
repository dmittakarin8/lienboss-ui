# LienBoss - Tax Lien Certificate Aggregator

A comprehensive platform for viewing and analyzing tax lien certificate data across multiple jurisdictions.

## Features

- **Comprehensive Database**: Access thousands of tax lien certificates with detailed property information
- **Advanced Filtering**: Filter by face amount, location, and other criteria
- **Real-time Data**: Updated certificate information throughout the day
- **User Watchlists**: Save certificates of interest for later review
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Infinite Scroll**: Efficiently load large datasets without pagination

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4, shadcn/ui components
- **Authentication**: Clerk
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Clerk account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lienboss-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy the `.env.local` file and update it with your credentials:
   ```bash
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key

   # App Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up Clerk Authentication**
   
   - Create a Clerk account at [clerk.com](https://clerk.com)
   - Create a new application
   - Copy your publishable key and secret key to the environment variables
   - Configure your sign-in and sign-up pages

5. **Set up Supabase Database**
   
   The application expects the following tables:
   - `core_certificate_details` - Main certificate data
   - `user_watchlist` - User saved certificates
   - `user_notification_preferences` - User notification settings

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
lienboss-ui/
├── app/                    # Next.js app directory
│   ├── certificates/       # Certificate list page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── certificate-list-view.tsx
├── lib/                  # Utility functions and configurations
│   ├── hooks/            # Custom React hooks
│   ├── supabase.ts       # Supabase client
│   └── utils.ts          # Utility functions
├── middleware.ts         # Clerk authentication middleware
└── package.json
```

## Database Schema

### core_certificate_details
Main table containing tax lien certificate information:
- `id` (UUID) - Primary key
- `cert_id` (text) - Certificate ID
- `parcel_id` (text) - Parcel ID
- `face_amount` (numeric) - Face amount of the certificate
- `bid_count` (integer) - Number of bids
- `assessed_value` (numeric) - Property assessed value
- `situs_address` (text) - Property address
- `parcel_city` (text) - City
- `parcel_state` (text) - State
- `status` (text) - Certificate status
- And more...

### user_watchlist
User saved certificates:
- `id` (UUID) - Primary key
- `user_id` (text) - Clerk user ID
- `certificate_details_id` (UUID) - Reference to certificate
- `created_at` (timestamp) - When added to watchlist

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Adding New Features

1. **New Pages**: Add to `app/` directory
2. **Components**: Add to `components/` directory
3. **Hooks**: Add to `lib/hooks/` directory
4. **Database Changes**: Use Supabase migrations

## Deployment

The application can be deployed to Vercel, Netlify, or any other Next.js-compatible platform.

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set environment variables** on your deployment platform

3. **Deploy**

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is proprietary software. All rights reserved.

## Support

For support, please contact the development team or create an issue in the repository.
