import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  IconButton,
  Tooltip,
  Grid,
  Divider
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Link as LinkIcon,
  AccessTime as TimeIcon,
  LocationOn as LocationIcon,
  Visibility as ClickIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

import { getShortenedUrls, getClickData, cleanupExpiredUrls, isUrlExpired } from '../utils/storage';
import logger from '../utils/logger';

const Statistics = () => {
  const [urls, setUrls] = useState([]);
  const [clickData, setClickData] = useState({});
  const [expandedUrl, setExpandedUrl] = useState(null);

  const loadData = () => {
    const allUrls = getShortenedUrls();
    const cleanedCount = cleanupExpiredUrls();
    
    if (cleanedCount > 0) {
      logger.info('Cleaned up expired URLs', { count: cleanedCount });
    }

    // Reload after cleanup
    const updatedUrls = getShortenedUrls();
    setUrls(updatedUrls);

    // Load click data for all URLs
    const allClickData = {};
    updatedUrls.forEach(url => {
      allClickData[url.id] = getClickData(url.id);
    });
    setClickData(allClickData);

    logger.info('Statistics data loaded', { 
      totalUrls: updatedUrls.length,
      cleanedExpired: cleanedCount 
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = () => {
    loadData();
    logger.info('Statistics refreshed manually');
  };

  const handleDeleteUrl = (urlId) => {
    const updatedUrls = urls.filter(url => url.id !== urlId);
    setUrls(updatedUrls);
    
    // Remove from localStorage
    const storedUrls = getShortenedUrls().filter(url => url.id !== urlId);
    localStorage.setItem('shortened_urls', JSON.stringify(storedUrls));
    
    logger.info('URL deleted from statistics', { urlId });
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusChip = (url) => {
    if (isUrlExpired(url)) {
      return <Chip label="Expired" color="error" size="small" />;
    }
    return <Chip label="Active" color="success" size="small" />;
  };

  const getLocationDisplay = (click) => {
    if (click.country && click.country !== 'Unknown') {
      return `${click.city || 'Unknown'}, ${click.country}`;
    }
    return 'Unknown Location';
  };

  const totalClicks = urls.reduce((sum, url) => sum + (url.clickCount || 0), 0);
  const activeUrls = urls.filter(url => !isUrlExpired(url)).length;
  const expiredUrls = urls.length - activeUrls;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Insights Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
        >
          Refresh
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ border: '1px solid rgba(255,255,255,0.1)' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total URLs
              </Typography>
              <Typography variant="h4">
                {urls.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ border: '1px solid rgba(45,212,191,0.4)' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Active URLs
              </Typography>
              <Typography variant="h4" color="success.main">
                {activeUrls}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ border: '1px solid rgba(220,38,38,0.4)' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Expired URLs
              </Typography>
              <Typography variant="h4" color="error.main">
                {expiredUrls}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ border: '1px solid rgba(124,92,255,0.5)' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Clicks
              </Typography>
              <Typography variant="h4" color="primary.main">
                {totalClicks}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {urls.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          No shortened URLs found. Create some URLs using the URL Shortener page.
        </Alert>
      ) : (
        <Paper elevation={0} sx={{ p: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <Typography variant="h5" gutterBottom>
            Shortened URLs ({urls.length})
          </Typography>
          <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.08)' }} />
          
          {urls.map((url) => (
            <Accordion 
              key={url.id} 
              expanded={expandedUrl === url.id}
              onChange={() => setExpandedUrl(expandedUrl === url.id ? null : url.id)}
              sx={{ mb: 1, border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" mr={2}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <LinkIcon color="primary" />
                    <Typography variant="h6">
                      {window.location.origin}/{url.shortcode}
                    </Typography>
                    {getStatusChip(url)}
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <Chip 
                      icon={<ClickIcon />}
                      label={`${url.clickCount || 0} clicks`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                    <Tooltip title="Delete URL">
                      <IconButton 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUrl(url.id);
                        }}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </AccordionSummary>
              
              <AccordionDetails>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom>
                      URL Details
                    </Typography>
                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary">
                        Original URL:
                      </Typography>
                      <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                        {url.longUrl}
                      </Typography>
                    </Box>
                    
                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary">
                        Created:
                      </Typography>
                      <Typography variant="body1">
                        {formatTimestamp(url.createdAt)}
                      </Typography>
                    </Box>
                    
                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary">
                        Expires:
                      </Typography>
                      <Typography variant="body1">
                        {formatTimestamp(url.expiresAt)}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Validity:
                      </Typography>
                      <Typography variant="body1">
                        {url.validityMinutes} minutes
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom>
                      Click Statistics
                    </Typography>
                    
                    {clickData[url.id] && clickData[url.id].length > 0 ? (
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell sx={{ color: 'text.secondary' }}>
                                <TimeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                Timestamp
                              </TableCell>
                              <TableCell sx={{ color: 'text.secondary' }}>
                                <LocationIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                Location
                              </TableCell>
                              <TableCell sx={{ color: 'text.secondary' }}>Referrer</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {clickData[url.id].slice(-10).reverse().map((click, index) => (
                              <TableRow key={index}>
                                <TableCell>
                                  {formatTimestamp(click.timestamp)}
                                </TableCell>
                                <TableCell>
                                  {getLocationDisplay(click)}
                                </TableCell>
                                <TableCell>
                                  {click.referrer || 'Direct'}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No clicks recorded yet
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </Paper>
      )}
    </Box>
  );
};

export default Statistics;