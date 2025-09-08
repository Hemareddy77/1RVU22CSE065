import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link as RouterLink, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, Container, Typography, Button, Stack, Paper } from '@mui/material';

import UrlShortener from './components/UrlShortener';
import Statistics from './components/Statistics';
import RedirectHandler from './components/RedirectHandler';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { isAuthenticated, getCurrentUser, logout } from './utils/auth';
import logger from './utils/logger';

// Aurora-inspired custom theme for a unique look
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7c5cff' },
    secondary: { main: '#2dd4bf' },
    background: { default: '#0b0b12', paper: 'rgba(255,255,255,0.06)' },
    text: { primary: '#e6e8ee', secondary: '#a5acc3' }
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial',
    h4: { fontWeight: 700, letterSpacing: 0.2 },
    h6: { fontWeight: 600 }
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backdropFilter: 'blur(8px)' } } },
    MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 12 } } }
  }
});

function NavActions() {
  const navigate = useNavigate();
  const [authed, setAuthed] = React.useState(isAuthenticated());
  const userRef = React.useRef(getCurrentUser());

  React.useEffect(() => {
    const interval = setInterval(() => {
      const nowAuthed = isAuthenticated();
      if (nowAuthed !== authed) {
        userRef.current = getCurrentUser();
        setAuthed(nowAuthed);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [authed]);

  const handleLogout = () => {
    logout();
    logger.info('User logged out');
    userRef.current = null;
    setAuthed(false);
    navigate('/');
  };

  if (!authed) {
    return (
      <Stack direction="row" spacing={1}>
        <Button component={RouterLink} to="/" variant="contained" color="primary">
          Shorten URLs
        </Button>
        <Button component={RouterLink} to="/login" variant="outlined" color="secondary">
          Login
        </Button>
      </Stack>
    );
  }

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Button component={RouterLink} to="/" variant="contained" color="primary">
        Shorten URLs
      </Button>
      <Button component={RouterLink} to="/statistics" variant="outlined" color="secondary">
        Statistics
      </Button>
      <Typography variant="body2" sx={{ ml: 1, mr: 1, color: 'text.secondary' }}>
        {userRef.current?.name || 'User'}
      </Typography>
      <Button onClick={handleLogout} variant="outlined" color="inherit">
        Logout
      </Button>
    </Stack>
  );
}

function App() {
  React.useEffect(() => {
    logger.info('App initialized', {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    });
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ flexGrow: 1 }}>
          {/* Page-local navigation replacing in-app AppBar */}
          <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Paper elevation={0} sx={{ p: 2.5, border: '1px solid rgba(255,255,255,0.08)' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between">
                <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                  Craft beautiful short links
                </Typography>
                <NavActions />
              </Stack>
            </Paper>
          </Container>

          {/* Main routed content */}
          <Container maxWidth="lg" sx={{ mt: 3, mb: 6 }}>
            <Routes>
              <Route path="/" element={<UrlShortener />} />
              <Route path="/login" element={<Login />} />
              <Route path="/statistics" element={
                <ProtectedRoute>
                  <Statistics />
                </ProtectedRoute>
              } />
              <Route path="/:shortcode" element={<RedirectHandler />} />
            </Routes>
          </Container>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;