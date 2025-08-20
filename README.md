# Stealth Browser Automation

A Node.js application using Playwright with advanced stealth techniques to avoid robot detection while listening to DOM events on any page you visit dynamically.

## Features

- **Anti-Detection**: Advanced stealth techniques to avoid bot detection
- **DOM Event Monitoring**: Automatically listens to all DOM events on visited pages
- **Dynamic Page Visiting**: Visit any URL dynamically with stealth configuration
- **Human-like Behavior**: Simulates human mouse movements and interactions
- **Comprehensive Logging**: Tracks DOM events and page interactions

## Installation

1. Install dependencies:
```bash
npm install
```

2. Install Playwright browsers:
```bash
npm run install-browsers
```

## Usage

### Basic Usage

```bash
npm start
```

This will launch the browser and test several bot detection websites to verify stealth capabilities.

### Programmatic Usage

```javascript
const StealthBrowser = require('./index.js');

async function example() {
  const browser = new StealthBrowser();
  
  // Launch the browser
  await browser.launch();
  
  // Visit any page
  const result = await browser.visitPage('https://example.com');
  console.log('Page result:', result);
  
  // Get browser info to verify stealth
  const info = await browser.getPageInfo();
  console.log('Browser info:', info);
  
  // Close when done
  await browser.close();
}
```

## Stealth Features

- Removes `navigator.webdriver` property
- Spoofs navigator properties (plugins, languages, etc.)
- Custom WebGL renderer information
- Realistic viewport and user agent
- Human-like mouse movements
- Random delays between actions
- Comprehensive browser argument optimization

## DOM Event Monitoring

The application automatically:
- Intercepts all `addEventListener` and `removeEventListener` calls
- Monitors DOM mutations in real-time
- Logs event types, targets, and timestamps
- Provides access to event logs via `window.getEventLog()`

## Testing

The application includes tests for several bot detection websites:
- bot.sannysoft.com
- intoli.com headless detection
- areyouheadless detection
- Basic example.com test

## Notes

- Browser remains open for manual testing after automated tests
- Press Ctrl+C to exit gracefully
- All stealth techniques are applied automatically on page load
- DOM events are monitored continuously while pages are active
