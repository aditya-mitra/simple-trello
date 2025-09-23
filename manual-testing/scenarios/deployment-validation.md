# Deployment Validation Testing

## Overview
Manual validation scenarios for deployment testing, including static hosting and local file usage compatibility.

## Deployment Methods

### Method 1: Static Web Hosting

**Purpose**: Test deployment to web servers (Nginx, Apache, Netlify, Vercel, etc.)

**Prerequisites**:
- Production build completed (`npm run build`)
- Web server or hosting platform access
- HTTPS support (required for Trello API)

**Deployment Steps**:

1. **Build Production Version**
   ```bash
   npm run build
   ```
   - [ ] Build completes without errors
   - [ ] `dist/` directory created
   - [ ] Files generated: `index.html`, `assets/*.js`, `assets/*.css`

2. **Upload to Hosting Platform**
   - [ ] Upload entire `dist/` folder contents to web root
   - [ ] Verify all assets are uploaded correctly
   - [ ] Check file permissions (readable by web server)

3. **Configure HTTPS**
   - [ ] Ensure site served over HTTPS (required for Trello API)
   - [ ] Test HTTP redirects to HTTPS
   - [ ] Verify SSL certificate is valid

4. **Update Trello API Settings**
   - [ ] Add production domain to Trello API key allowed origins
   - [ ] Test from `https://yoursite.com` in allowed origins list
   - [ ] Verify CORS settings accept your domain

**Testing Checklist**:
- [ ] Page loads without 404 errors
- [ ] All CSS and JavaScript files load correctly
- [ ] No console errors on page load
- [ ] Credentials form appears and functions
- [ ] API calls work from production domain
- [ ] Boards load successfully with valid credentials
- [ ] Error popups work correctly
- [ ] All links and interactions functional

### Method 2: Local File Usage (file:// protocol)

**Purpose**: Test opening HTML file directly from file system

**Prerequisites**:
- Production build completed
- Modern web browser
- Local file access permissions

**Setup Steps**:

1. **Prepare Local Files**
   - [ ] Copy `dist/` folder to desired location
   - [ ] Rename folder to something descriptive (e.g., `trello-boards-app`)
   - [ ] Verify all files present and readable

2. **Browser Configuration** (if needed)
   Some browsers may require flags for local file CORS:

   **Chrome**:
   ```bash
   # May need for CORS issues
   chrome --allow-file-access-from-files --disable-web-security --disable-features=VizDisplayCompositor
   ```

   **Firefox**:
   - Usually works without flags
   - May need to set `security.fileuri.strict_origin_policy` to `false` in about:config

   **Safari**:
   - Usually works without configuration
   - "Develop" menu → "Disable Cross-Origin Restrictions" if needed

3. **Open Application**
   - [ ] Navigate to `dist/index.html` in file explorer
   - [ ] Double-click to open in default browser, OR
   - [ ] Open browser and use File → Open to select `index.html`

**File Protocol Testing Checklist**:
- [ ] Page loads and displays correctly
- [ ] CSS styling applied properly
- [ ] JavaScript functionality works
- [ ] Credentials form accepts input
- [ ] API calls function (may need browser flags)
- [ ] Error handling works appropriately
- [ ] All interactive elements respond

**Common File Protocol Issues**:

**Issue**: CORS errors when calling Trello API
**Solution**: Use browser flags or consider proxy setup

**Issue**: Blank page or missing styles
**Solution**: Verify all relative paths are correct in build

**Issue**: JavaScript modules not loading
**Solution**: Serve from local web server instead

### Method 3: Local Development Server

**Purpose**: Test using local web server for development/testing

**Options**:

**Option 3.1: Vite Preview Server**
```bash
npm run preview
```
- [ ] Server starts on `http://localhost:4173`
- [ ] Production build served correctly
- [ ] Hot reload disabled (production mode)

**Option 3.2: Simple HTTP Server**
```bash
# Python 3
cd dist && python -m http.server 8000

# Node.js (if http-server installed globally)
cd dist && npx http-server -p 8000

# PHP (if available)
cd dist && php -S localhost:8000
```

**Local Server Testing**:
- [ ] Application loads at `http://localhost:PORT`
- [ ] All features work as expected
- [ ] API calls succeed
- [ ] No CORS issues
- [ ] Performance is acceptable

### Method 4: CDN Deployment

**Purpose**: Test deployment via Content Delivery Network

**Popular CDN Options**:
- Netlify (drag & drop deployment)
- Vercel (GitHub integration)
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting

**CDN Deployment Process**:

1. **Prepare Build**
   - [ ] Production build completed
   - [ ] Build files optimized and minified
   - [ ] Assets have appropriate cache headers

2. **Deploy to CDN**
   - [ ] Upload/deploy via CDN platform
   - [ ] Configure custom domain (if desired)
   - [ ] Set up HTTPS (usually automatic)
   - [ ] Configure cache settings

3. **DNS and SSL**
   - [ ] DNS pointing to CDN
   - [ ] SSL certificate provisioned
   - [ ] HTTP → HTTPS redirects working

4. **Trello API Configuration**
   - [ ] Add CDN domain to Trello API allowed origins
   - [ ] Test API access from deployed URL

## Performance Validation

### Load Time Metrics

**Target Performance**:
- [ ] Initial page load: < 2 seconds
- [ ] First Contentful Paint: < 1 second
- [ ] Time to Interactive: < 3 seconds
- [ ] Total bundle size: < 50KB compressed

**Testing Tools**:
- Browser DevTools (Network, Performance tabs)
- Lighthouse audit
- WebPageTest.org
- GTmetrix

**Performance Checklist**:
- [ ] CSS and JavaScript files minified
- [ ] Gzip/Brotli compression enabled
- [ ] Appropriate cache headers set
- [ ] No unnecessary network requests
- [ ] Reasonable bundle sizes

### Browser Compatibility Testing

Test deployed application in:

**Desktop Browsers**:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

**Mobile Browsers**:
- [ ] Chrome Mobile (Android)
- [ ] Safari Mobile (iOS)
- [ ] Firefox Mobile
- [ ] Samsung Internet

**Compatibility Checklist**:
- [ ] All browsers load page correctly
- [ ] JavaScript functionality works
- [ ] CSS renders properly
- [ ] Touch interactions work (mobile)
- [ ] Responsive design functions
- [ ] No browser-specific errors

## Security Validation

### HTTPS Requirements

**Security Checklist**:
- [ ] Site served exclusively over HTTPS
- [ ] HTTP requests redirect to HTTPS
- [ ] Valid SSL certificate installed
- [ ] No mixed content warnings
- [ ] Secure headers configured (if possible)

**Headers to Consider** (server configuration):
```
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Content-Security-Policy: default-src 'self' https://api.trello.com; style-src 'self' 'unsafe-inline'
```

### API Security

**API Security Checklist**:
- [ ] API keys never exposed in source code
- [ ] Credentials stored in sessionStorage only
- [ ] No sensitive data in browser logs
- [ ] CORS properly configured on Trello API
- [ ] No credential leakage in network requests

## Troubleshooting Common Deployment Issues

### Issue: Blank Page on Deployment

**Possible Causes**:
- Incorrect base path in build
- Missing files in upload
- Server not serving index.html for routes

**Solutions**:
- Verify `base: './'` in vite.config.ts
- Check all files uploaded correctly
- Configure server for SPA routing

### Issue: CORS Errors on Production

**Possible Causes**:
- Domain not added to Trello API settings
- HTTP instead of HTTPS
- Incorrect origin configuration

**Solutions**:
- Add production domain to Trello API key settings
- Ensure HTTPS is used
- Check exact domain format (with/without www)

### Issue: 404 Errors for Assets

**Possible Causes**:
- Incorrect asset paths
- Server configuration issues
- Missing files in deployment

**Solutions**:
- Verify relative paths in built files
- Check server directory structure
- Ensure all assets uploaded

### Issue: JavaScript Not Working

**Possible Causes**:
- Module loading issues
- Browser compatibility
- CSP restrictions

**Solutions**:
- Check browser console for errors
- Verify ES module support
- Adjust Content Security Policy if needed

## Deployment Checklist Template

**Pre-Deployment**:
- [ ] Production build successful
- [ ] All tests passing
- [ ] Performance metrics acceptable
- [ ] Security review completed

**Deployment Process**:
- [ ] Files uploaded/deployed successfully
- [ ] HTTPS configured and working
- [ ] Domain configured correctly
- [ ] Trello API settings updated

**Post-Deployment Testing**:
- [ ] Basic functionality test
- [ ] Cross-browser compatibility
- [ ] Mobile device testing
- [ ] Performance validation
- [ ] Security verification

**Go-Live**:
- [ ] DNS propagated
- [ ] SSL certificate active
- [ ] All systems operational
- [ ] Monitoring in place (if applicable)

## Monitoring and Maintenance

### Ongoing Checks

**Regular Validation**:
- [ ] SSL certificate expiration
- [ ] Domain renewal dates
- [ ] API key functionality
- [ ] Browser compatibility updates
- [ ] Security patches

**Performance Monitoring**:
- [ ] Load times remain acceptable
- [ ] Error rates are low
- [ ] User feedback collection
- [ ] Analytics setup (if desired)

This deployment validation ensures the application works correctly across different hosting environments and provides a reliable user experience.