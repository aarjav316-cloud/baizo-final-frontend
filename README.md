# Baiso Frontend

A modern mobile-first web application for hostel, tiffin, maid, and chef services.

## Features

- 🏠 Hostel booking and management
- 🍱 Tiffin service subscriptions
- 👩‍🍳 Chef hiring platform
- 🧹 Maid service booking
- 📱 Mobile-only responsive design
- 🔐 OTP-based authentication

## Tech Stack

- React 18
- Vite
- React Router (client-side routing)
- Modern CSS with inline styles

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Vercel will auto-detect Vite configuration
4. Deploy!

Or use Vercel CLI:

```bash
npm install -g vercel
vercel
```

### Environment Variables

No environment variables required for frontend.

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── LocationModal.jsx
│   └── MobileOnly.jsx
├── pages/           # Page components
│   ├── Login.jsx
│   ├── OtpVerification.jsx
│   ├── Dashboard.jsx
│   ├── Services.jsx
│   ├── Profile.jsx
│   ├── EditProfile.jsx
│   ├── Saved.jsx
│   ├── HostelDetail.jsx
│   ├── TiffinDetail.jsx
│   ├── MaidDetail.jsx
│   └── ChefDetail.jsx
├── App.jsx          # Main app component
└── main.jsx         # Entry point
```

## Features

### Mobile-Only Design
The app is optimized for mobile devices. Desktop users will see a message to open on mobile.

### Pages
- **Login**: Phone number authentication
- **OTP Verification**: Secure OTP verification
- **Dashboard**: Main hub with featured services
- **Services**: Browse hostels, tiffins, maids, and chefs
- **Profile**: User profile and settings
- **Detail Pages**: Detailed views for each service type

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Private - All rights reserved

## Contact

For support, contact the development team.
