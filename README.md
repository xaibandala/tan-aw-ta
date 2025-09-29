# Tanawta Stream Hub

A modern YouTube video streaming and discovery platform built with React and TypeScript.

## Project Overview

Tanawta Stream Hub is a comprehensive video streaming application that provides users with a seamless experience for discovering, watching, and interacting with YouTube content. The platform features a clean, modern interface with advanced search capabilities, trending video discovery, and personalized user experience.

## Key Features

- **Video Discovery**: Browse trending videos, most popular content, and search across YouTube
- **Advanced Search**: Powerful search functionality with filters and sorting options
- **Video Playback**: Integrated video player for YouTube content
- **Responsive Design**: Mobile-first design that works seamlessly across all devices
- **Real-time Updates**: Live data fetching from YouTube API
- **User Authentication**: Secure login and user management system
- **Content Categorization**: Organized video categories and trending sections
- **Modern UI**: Built with shadcn-ui components and Tailwind CSS

## Technology Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **TypeScript**: Type-safe development with full IntelliSense support
- **Vite**: Fast build tool and development server
- **React Router**: Client-side routing for SPA navigation
- **TanStack Query**: Server state management and data fetching

### UI & Styling
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn-ui**: Modern, accessible UI components
- **Radix UI**: Headless UI primitives
- **Framer Motion**: Smooth animations and transitions
- **AOS (Animate On Scroll)**: Scroll-based animations

### APIs & Services
- **YouTube Data API v3**: Video content and metadata
- **YouTube IFrame Player API**: Embedded video playback

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/             # Application pages/routes
├── services/          # API services and data management
├── hooks/             # Custom React hooks
├── lib/               # Utility functions and constants
└── App.tsx            # Main application component
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### YouTube Data API Setup (Required)

Before using the system, you must set up the YouTube Data API:

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable "YouTube Data API v3"
4. Create credentials (API key)
5. Add your API key to the application configuration

### Installation

1. **Clone the repository**
   ```sh
   git clone https://github.com/your-username/tanawta-stream-hub.git
   cd tanawta-stream-hub
   ```

2. **Install dependencies**
   ```sh
   npm install
   ```

3. **Configure API key**
   Create a `.env` file in the project root:
   ```env
   VITE_YOUTUBE_API_KEY=your_youtube_api_key_here
   ```

4. **Run the development server**
   ```sh
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173` to view the application.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## API Configuration

The application requires a YouTube Data API key to function. Refer to the **YouTube Data API Setup** section in Getting Started for detailed configuration instructions.

## Deployment

### Build for Production

```sh
npm run build
```

The built files will be available in the `dist/` directory.

### Deploy to Static Hosting

The application can be deployed to any static hosting service:

- **Vercel**: Connect your GitHub repository and deploy
- **Netlify**: Drag and drop the `dist/` folder or connect Git repo
- **GitHub Pages**: Configure GitHub Pages in repository settings

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_YOUTUBE_API_KEY=your_youtube_api_key_here
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation
- Review the code comments for additional context
