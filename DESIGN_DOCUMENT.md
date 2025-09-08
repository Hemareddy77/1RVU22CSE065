# React URL Shortener - Design Document

## Overview
This document outlines the architecture, design decisions, and implementation details for the React URL Shortener Web App.

## Data Model Decisions

### URL Object Structure
```javascript
{
  id: string,              // Unique identifier (timestamp-based)
  longUrl: string,         // Original long URL
  shortcode: string,       // Generated or custom shortcode
  expiresAt: string,       // ISO timestamp of expiration
  validityMinutes: number, // Validity period in minutes
  createdAt: string,       // ISO timestamp of creation
  clickCount: number       // Total number of clicks
}
```

### Click Data Structure
```javascript
{
  timestamp: string,       // ISO timestamp of click
  referrer: string,        // Source/referrer URL
  country: string,         // Approximate country
  city: string,            // Approximate city
  coordinates: object      // Location coordinates (if available)
}
```

### Storage Strategy
- **Primary Storage**: localStorage for client-side persistence
- **Data Keys**: 
  - `shortened_urls`: Array of URL objects
  - `url_clicks`: Object with URL IDs as keys and click arrays as values
  - `app_logs`: Application logs for debugging

## Routing Strategy

### React Router Implementation
- **Base Route**: `/` - URL Shortener page
- **Statistics Route**: `/statistics` - Statistics and analytics page
- **Redirect Route**: `/:shortcode` - Dynamic route for URL redirection

### Redirection Logic
1. User visits `http://localhost:3000/abc123`
2. React Router matches `/:shortcode` pattern
3. `RedirectHandler` component extracts shortcode
4. Component looks up shortcode in localStorage
5. Validates URL existence and expiration
6. Records click data with referrer and location info
7. Redirects to original URL using `window.location.href`

## Client-Side Persistence

### localStorage Implementation
- **Automatic Cleanup**: Expired URLs are automatically removed on statistics page load
- **Data Validation**: All stored data is validated before use
- **Error Handling**: Graceful fallback if localStorage is unavailable
- **Storage Limits**: Implemented limits to prevent storage quota exceeded errors

### Data Management
- **CRUD Operations**: Create, Read, Update, Delete for URLs and click data
- **Batch Operations**: Support for shortening up to 5 URLs simultaneously
- **Real-time Updates**: Statistics update immediately after URL creation

## Custom Logging Middleware

### Logger Features
- **Structured Logging**: Consistent log format with timestamp, level, message, and metadata
- **Multiple Levels**: INFO, WARN, ERROR, DEBUG
- **Persistence**: Logs stored in localStorage for debugging
- **Memory Management**: Automatic cleanup of old logs
- **Development Mode**: Console output in development environment

### Log Structure
```javascript
{
  timestamp: string,    // ISO timestamp
  level: string,        // Log level
  message: string,      // Log message
  data: object,         // Additional data
  userAgent: string,    // Browser info
  url: string          // Current page URL
}
```

## Validation Strategy

### URL Validation
- **Format Check**: Uses native URL constructor for validation
- **Protocol Check**: Ensures URLs have valid protocols (http/https)
- **Required Field**: Long URL is mandatory

### Shortcode Validation
- **Length**: 3-20 characters
- **Character Set**: Alphanumeric only (a-z, A-Z, 0-9)
- **Uniqueness**: Checked against existing URLs
- **Auto-generation**: Random 6-character codes if not provided

### Expiry Validation
- **Range**: 1 minute to 7 days (10080 minutes)
- **Default**: 30 minutes if not specified
- **Type**: Integer validation

## Error Handling

### Client-Side Validation
- **Form Validation**: Real-time validation with error messages
- **Duplicate Prevention**: Shortcode uniqueness checking
- **Input Sanitization**: URL and shortcode sanitization

### Runtime Error Handling
- **Graceful Degradation**: App continues functioning if localStorage fails
- **User Feedback**: Clear error messages for all failure scenarios
- **Logging**: All errors logged for debugging

### Edge Cases Handled
- **Expired URLs**: Clear messaging and cleanup
- **Invalid Shortcodes**: 404-style error page
- **Storage Quota**: Graceful handling of localStorage limits
- **Network Issues**: Offline-first approach with localStorage

## Assumptions Made

### Technical Assumptions
1. **Browser Support**: Modern browsers with localStorage and ES6+ support
2. **No Backend**: Fully client-side application using localStorage
3. **Single User**: No multi-user or authentication requirements
4. **Session Persistence**: URLs persist across browser sessions

### Business Logic Assumptions
1. **Default Expiry**: 30 minutes for URLs without specified expiry
2. **Maximum URLs**: 5 URLs can be shortened simultaneously
3. **Location Data**: Mock location data (real implementation would use geolocation API)
4. **Referrer Tracking**: Basic referrer information from document.referrer

### UI/UX Assumptions
1. **Material Design**: Consistent Material UI components throughout
2. **Responsive Design**: Mobile-first responsive layout
3. **Accessibility**: Basic accessibility features with proper ARIA labels
4. **Performance**: Optimized for fast loading and smooth interactions

## Security Considerations

### Client-Side Security
- **Input Validation**: All user inputs validated and sanitized
- **XSS Prevention**: React's built-in XSS protection
- **URL Validation**: Prevents malicious URL injection

### Data Privacy
- **Local Storage Only**: No data sent to external servers
- **Minimal Data Collection**: Only necessary data stored
- **User Control**: Users can clear all data via browser settings

## Performance Optimizations

### Code Splitting
- **Component-based**: Each major component in separate files
- **Lazy Loading**: Potential for lazy loading statistics page

### Data Management
- **Efficient Storage**: Minimal data stored in localStorage
- **Cleanup**: Automatic cleanup of expired data
- **Memory Management**: Limited log retention

### UI Performance
- **Material UI**: Optimized component library
- **Virtual Scrolling**: Potential for large URL lists
- **Debounced Input**: Form validation optimization

## Future Enhancements

### Potential Improvements
1. **Backend Integration**: Real API endpoints for URL shortening
2. **User Authentication**: Multi-user support with accounts
3. **Advanced Analytics**: More detailed click tracking and analytics
4. **QR Code Generation**: QR codes for shortened URLs
5. **Bulk Operations**: Import/export functionality
6. **Custom Domains**: Support for custom short domains
7. **API Integration**: RESTful API for external integrations

### Technical Debt
1. **Error Boundaries**: React error boundaries for better error handling
2. **Testing**: Unit and integration tests
3. **TypeScript**: Migration to TypeScript for better type safety
4. **PWA Features**: Service worker for offline functionality
5. **Performance Monitoring**: Real-time performance metrics