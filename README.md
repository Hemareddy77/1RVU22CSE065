# React URL Shortener Web App

A fully functional, responsive React frontend application that acts as a URL Shortener. The app allows users to shorten long URLs, manage expiry times, create custom shortcodes, and view detailed statistics.

## Features

- ✅ **URL Shortening**: Shorten up to 5 URLs simultaneously
- ✅ **Custom Expiry**: Set custom validity periods (1 minute to 7 days)
- ✅ **Custom Shortcodes**: Create your own alphanumeric shortcodes
- ✅ **Statistics Tracking**: View click counts, timestamps, referrers, and locations
- ✅ **Client-Side Routing**: React Router for seamless navigation and redirection
- ✅ **Persistent Storage**: localStorage for data persistence across sessions
- ✅ **Custom Logging**: Structured logging middleware (no console.log)
- ✅ **Material UI**: Clean, modern interface with Material Design
- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Error Handling**: Comprehensive validation and error management

## Tech Stack

- **React 18** - Functional components with hooks
- **React Router 6** - Client-side routing and redirection
- **Material UI 5** - UI component library
- **localStorage** - Client-side data persistence
- **Custom Logging Middleware** - Structured application logging

## Installation

1. **Clone or download the project**
2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open your browser** and navigate to `http://localhost:3000`

## Usage

### Shortening URLs

1. **Navigate to the home page** (`http://localhost:3000`)
2. **Enter up to 5 URLs** with optional:
   - Custom expiry time (in minutes)
   - Custom shortcode
3. **Click "Shorten URLs"** to generate short links
4. **Copy the generated short URLs** using the copy button

### Viewing Statistics

1. **Navigate to Statistics** (`http://localhost:3000/statistics`)
2. **View summary cards** showing total URLs, active URLs, expired URLs, and total clicks
3. **Expand individual URLs** to see:
   - Original URL and creation details
   - Click statistics with timestamps
   - Referrer information
   - Approximate location data

### Using Short URLs

1. **Click any generated short URL** (e.g., `http://localhost:3000/abc123`)
2. **Automatic redirection** to the original URL
3. **Click tracking** - each click is recorded with metadata

## Project Structure

```
src/
├── components/
│   ├── UrlShortener.js      # Main URL shortening form
│   ├── Statistics.js        # Statistics and analytics page
│   └── RedirectHandler.js   # Handles short URL redirections
├── utils/
│   ├── logger.js            # Custom logging middleware
│   ├── validation.js        # URL and shortcode validation
│   └── storage.js          # localStorage management
├── App.js                   # Main app component with routing
└── index.js                 # Application entry point
```

## Key Features Explained

### Custom Logging Middleware
- Replaces all `console.log` statements
- Structured logging with timestamps and metadata
- Persistent storage in localStorage
- Multiple log levels (INFO, WARN, ERROR, DEBUG)

### URL Validation
- **Format validation**: Ensures valid URL format
- **Shortcode validation**: Alphanumeric, 3-20 characters
- **Expiry validation**: 1 minute to 7 days range
- **Uniqueness checking**: Prevents duplicate shortcodes

### Client-Side Persistence
- **localStorage**: All data persisted across browser sessions
- **Automatic cleanup**: Expired URLs removed automatically
- **Error handling**: Graceful fallback if storage unavailable

### Redirection Logic
- **React Router**: Dynamic routes for shortcodes
- **Validation**: Checks URL existence and expiration
- **Click tracking**: Records referrer and location data
- **Error handling**: User-friendly error pages

## Default Behavior

- **Default Expiry**: 30 minutes if not specified
- **Auto-generated Shortcodes**: 6-character random alphanumeric codes
- **Maximum URLs**: 5 URLs can be shortened simultaneously
- **Storage Limit**: Automatic cleanup to prevent quota exceeded

## Error Handling

The app handles various error scenarios:

- **Invalid URLs**: Clear validation messages
- **Duplicate Shortcodes**: Uniqueness checking with user feedback
- **Expired URLs**: Clear expiration messages
- **Storage Errors**: Graceful degradation
- **Network Issues**: Offline-first approach

## Browser Compatibility

- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **ES6+ Support**: Required for React and modern JavaScript features
- **localStorage**: Required for data persistence

## Development

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App (not recommended)

### Environment

- **Development**: Logs output to browser console
- **Production**: Logs stored only in localStorage
- **Hot Reload**: Automatic reload on file changes

## Design Decisions

See `DESIGN_DOCUMENT.md` for detailed architecture and design decisions.

## License

This project is created for educational and demonstration purposes.