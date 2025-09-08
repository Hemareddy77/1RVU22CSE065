import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography, Alert, Button } from '@mui/material';
import { Home as HomeIcon } from '@mui/icons-material';

import { getShortenedUrls, addClickData, getApproximateLocation, getReferrer, isUrlExpired } from '../utils/storage';
import logger from '../utils/logger';

const RedirectHandler = () => {
  const { shortcode } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading, found, not-found, expired
  const [urlData, setUrlData] = useState(null);

  useEffect(() => {
    const handleRedirect = async () => {
      try {
        logger.info('Redirect attempt', { shortcode });

        const urls = getShortenedUrls();
        const url = urls.find(u => u.shortcode === shortcode);

        if (!url) {
          setStatus('not-found');
          logger.warn('Shortcode not found', { shortcode });
          return;
        }

        if (isUrlExpired(url)) {
          setStatus('expired');
          logger.warn('URL expired', { 
            shortcode, 
            expiresAt: url.expiresAt,
            longUrl: url.longUrl 
          });
          return;
        }

        setUrlData(url);
        setStatus('found');

        // Record click data
        const clickData = {
          referrer: getReferrer(),
          ...getApproximateLocation()
        };

        addClickData(url.id, clickData);

        logger.info('Redirect successful', {
          shortcode,
          longUrl: url.longUrl,
          clickData
        });

        // Redirect to the original URL
        setTimeout(() => {
          window.location.href = url.longUrl;
        }, 1000);

      } catch (error) {
        logger.error('Redirect error', { 
          shortcode, 
          error: error.message 
        });
        setStatus('not-found');
      }
    };

    handleRedirect();
  }, [shortcode]);

  const handleGoHome = () => {
    navigate('/');
    logger.info('User navigated to home from redirect page');
  };

  if (status === 'loading') {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        minHeight="50vh"
      >
        <CircularProgress size={60} sx={{ mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Redirecting...
        </Typography>
      </Box>
    );
  }

  if (status === 'not-found') {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        minHeight="50vh"
        textAlign="center"
      >
        <Alert severity="error" sx={{ mb: 3, maxWidth: 500 }}>
          <Typography variant="h6" gutterBottom>
            Short URL Not Found
          </Typography>
          <Typography variant="body1">
            The short URL <strong>/{shortcode}</strong> does not exist or has been removed.
          </Typography>
        </Alert>
        
        <Button
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={handleGoHome}
          size="large"
        >
          Go to URL Shortener
        </Button>
      </Box>
    );
  }

  if (status === 'expired') {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        minHeight="50vh"
        textAlign="center"
      >
        <Alert severity="warning" sx={{ mb: 3, maxWidth: 500 }}>
          <Typography variant="h6" gutterBottom>
            Short URL Expired
          </Typography>
          <Typography variant="body1">
            The short URL <strong>/{shortcode}</strong> has expired and is no longer available.
          </Typography>
          {urlData && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Expired on: {new Date(urlData.expiresAt).toLocaleString()}
            </Typography>
          )}
        </Alert>
        
        <Button
          variant="contained"
          startIcon={<HomeIcon />}
          onClick={handleGoHome}
          size="large"
        >
          Create New Short URL
        </Button>
      </Box>
    );
  }

  if (status === 'found' && urlData) {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        minHeight="50vh"
        textAlign="center"
      >
        <Alert severity="success" sx={{ mb: 3, maxWidth: 500 }}>
          <Typography variant="h6" gutterBottom>
            Redirecting...
          </Typography>
          <Typography variant="body1">
            You are being redirected to:
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              mt: 1, 
              wordBreak: 'break-all',
              fontFamily: 'monospace',
              backgroundColor: 'rgba(0,0,0,0.05)',
              padding: 1,
              borderRadius: 1
            }}
          >
            {urlData.longUrl}
          </Typography>
        </Alert>
        
        <CircularProgress size={40} sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          If you are not redirected automatically, 
          <Button 
            variant="text" 
            onClick={() => window.location.href = urlData.longUrl}
            sx={{ ml: 1 }}
          >
            click here
          </Button>
        </Typography>
      </Box>
    );
  }

  return null;
};

export default RedirectHandler;