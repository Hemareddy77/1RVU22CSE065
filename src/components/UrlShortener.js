import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Link as LinkIcon,
  Sparkles as SparklesIcon
} from '@mui/icons-material';

import { 
  isValidUrl, 
  validateShortcode, 
  validateExpiry, 
  generateShortcode,
  isShortcodeUnique 
} from '../utils/validation';
import { addShortenedUrl, getShortenedUrls } from '../utils/storage';
import logger from '../utils/logger';

const UrlShortener = () => {
  const [urls, setUrls] = useState([
    { longUrl: '', expiry: '', shortcode: '', errors: {} }
  ]);
  const [results, setResults] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addUrlField = () => {
    if (urls.length < 5) {
      setUrls([...urls, { longUrl: '', expiry: '', shortcode: '', errors: {} }]);
      logger.info('Added new URL field', { currentCount: urls.length + 1 });
    }
  };

  const removeUrlField = (index) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
      logger.info('Removed URL field', { index, remainingCount: newUrls.length });
    }
  };

  const updateUrl = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index] = { ...newUrls[index], [field]: value };
    
    // Clear errors when user starts typing
    if (newUrls[index].errors[field]) {
      delete newUrls[index].errors[field];
    }
    
    setUrls(newUrls);
  };

  const validateForm = () => {
    const existingUrls = getShortenedUrls();
    let isValid = true;
    const newUrls = [...urls];

    newUrls.forEach((url, index) => {
      const errors = {};

      // Validate long URL
      if (!url.longUrl.trim()) {
        errors.longUrl = 'URL is required';
        isValid = false;
      } else if (!isValidUrl(url.longUrl)) {
        errors.longUrl = 'Please enter a valid URL';
        isValid = false;
      }

      // Validate expiry
      const expiryValidation = validateExpiry(url.expiry);
      if (!expiryValidation.isValid) {
        errors.expiry = expiryValidation.message;
        isValid = false;
      }

      // Validate shortcode
      const shortcodeValidation = validateShortcode(url.shortcode);
      if (!shortcodeValidation.isValid) {
        errors.shortcode = shortcodeValidation.message;
        isValid = false;
      } else if (url.shortcode.trim() && !isShortcodeUnique(url.shortcode.trim(), existingUrls)) {
        errors.shortcode = 'This shortcode is already in use';
        isValid = false;
      }

      newUrls[index].errors = errors;
    });

    setUrls(newUrls);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      logger.warn('Form validation failed', { urls: urls.length });
      return;
    }

    setIsSubmitting(true);
    const newResults = [];

    try {
      for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        
        if (!url.longUrl.trim()) continue;

        const expiryValidation = validateExpiry(url.expiry);
        const shortcode = url.shortcode.trim() || generateShortcode();
        const expiresAt = new Date(Date.now() + expiryValidation.value * 60 * 1000);

        const urlData = {
          longUrl: url.longUrl.trim(),
          shortcode,
          expiresAt: expiresAt.toISOString(),
          validityMinutes: expiryValidation.value
        };

        const savedUrl = addShortenedUrl(urlData);
        newResults.push(savedUrl);

        logger.info('URL shortened successfully', {
          shortcode,
          longUrl: url.longUrl,
          expiresAt: expiresAt.toISOString()
        });
      }

      setResults(newResults);
      
      // Reset form
      setUrls([{ longUrl: '', expiry: '', shortcode: '', errors: {} }]);
      
      logger.info('Batch URL shortening completed', { 
        count: newResults.length,
        results: newResults.map(r => ({ shortcode: r.shortcode, id: r.id }))
      });

    } catch (error) {
      logger.error('Error shortening URLs', { error: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      logger.info('URL copied to clipboard', { url: text });
    }).catch((error) => {
      logger.error('Failed to copy to clipboard', { error: error.message });
    });
  };

  const getPreviewLink = (shortcode) => {
    const code = (shortcode || '').trim();
    if (!code) return `${window.location.origin}/•••••`;
    return `${window.location.origin}/${code}`;
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Aurora Link Studio
      </Typography>
      
      <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
        Design short, memorable links with custom codes and expiries
      </Typography>

      <Paper elevation={0} sx={{ p: 3, mb: 4, border: '1px solid rgba(255,255,255,0.08)' }}>
        <form onSubmit={handleSubmit}>
          {urls.map((url, index) => (
            <Card key={index} sx={{ mb: 2, border: '1px solid rgba(255,255,255,0.08)' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="h6" color="primary">
                    Link #{index + 1}
                  </Typography>
                  {urls.length > 1 && (
                    <Tooltip title="Remove this link">
                      <IconButton 
                        onClick={() => removeUrlField(index)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={7}>
                    <TextField
                      fullWidth
                      label="Destination URL *"
                      value={url.longUrl}
                      onChange={(e) => updateUrl(index, 'longUrl', e.target.value)}
                      error={!!url.errors.longUrl}
                      helperText={url.errors.longUrl || 'Paste the full URL to redirect to'}
                      placeholder="https://example.com/very-long-url"
                    />
                  </Grid>
                  
                  <Grid item xs={6} md={2}>
                    <TextField
                      fullWidth
                      label="Expiry (min)"
                      type="number"
                      value={url.expiry}
                      onChange={(e) => updateUrl(index, 'expiry', e.target.value)}
                      error={!!url.errors.expiry}
                      helperText={url.errors.expiry || 'Default 30'}
                      inputProps={{ min: 1, max: 10080 }}
                    />
                  </Grid>
                  
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      label="Custom Code"
                      value={url.shortcode}
                      onChange={(e) => updateUrl(index, 'shortcode', e.target.value)}
                      error={!!url.errors.shortcode}
                      helperText={url.errors.shortcode || 'Leave empty for auto'}
                      placeholder="aurora123"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip 
                          icon={<LinkIcon />}
                          label={getPreviewLink(url.shortcode)}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                        <Chip 
                          label={url.expiry ? `${url.expiry} min validity` : '30 min default'}
                          size="small"
                          color="secondary"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}

          <Box display="flex" justifyContent="space-between" alignItems="center" mt={3}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={addUrlField}
              disabled={urls.length >= 5}
            >
              Add Link ({urls.length}/5)
            </Button>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              sx={{ minWidth: 170 }}
            >
              {isSubmitting ? 'Creating…' : 'Create Short Links'}
            </Button>
          </Box>
        </form>
      </Paper>

      {results.length > 0 && (
        <Paper elevation={0} sx={{ p: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Typography variant="h5" gutterBottom color="success.main">
            Your short links are ready ({results.length})
          </Typography>
          <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />
          
          {results.map((result) => (
            <Card key={result.id} sx={{ mb: 2, border: '1px solid rgba(76, 175, 80, 0.5)' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                  <Typography variant="h6" color="success.main">
                    <LinkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    {window.location.origin}/{result.shortcode}
                  </Typography>
                  <Tooltip title="Copy URL">
                    <IconButton 
                      onClick={() => copyToClipboard(`${window.location.origin}/${result.shortcode}`)}
                      color="primary"
                    >
                      <CopyIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Original: {result.longUrl}
                </Typography>
                
                <Box display="flex" gap={1} flexWrap="wrap">
                  <Chip 
                    label={`Expires: ${new Date(result.expiresAt).toLocaleString()}`}
                    size="small"
                    color="warning"
                  />
                  <Chip 
                    label={`Validity: ${result.validityMinutes} min`}
                    size="small"
                    variant="outlined"
                  />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Paper>
      )}
    </Box>
  );
};

export default UrlShortener;