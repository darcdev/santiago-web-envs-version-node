const { chromium } = require('playwright');

class StealthBrowser {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.lastClickHTML = null;
    this.lastClickData = null;
  }

  async launch() {
    this.browser = await chromium.launch({
      headless: false,
      args: [
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-blink-features=AutomationControlled',
        '--disable-features=VizDisplayCompositor',
        '--disable-ipc-flooding-protection',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        '--disable-features=TranslateUI',
        '--disable-features=BlinkGenPropertyTrees',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-accelerated-jpeg-decoding',
        '--disable-accelerated-mjpeg-decode',
        '--disable-accelerated-video-decode',
        '--disable-accelerated-video-encode',
        '--disable-app-list-dismiss-on-blur',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-features=TranslateUI',
        '--disable-extensions',
        '--disable-plugins',
        '--disable-default-apps',
        '--disable-hang-monitor',
        '--disable-prompt-on-repost',
        '--disable-sync',
        '--disable-web-security',
        '--metrics-recording-only',
        '--no-first-run',
        '--safebrowsing-disable-auto-update',
        '--enable-automation=false',
        '--password-store=basic',
        '--use-mock-keychain'
      ]
    });

    this.context = await this.browser.newContext({
      viewport: { width: 1366, height: 768 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      locale: 'en-US',
      timezoneId: 'America/New_York',
      permissions: ['geolocation'],
      geolocation: { longitude: -74.006, latitude: 40.7128 },
      colorScheme: 'light',
      extraHTTPHeaders: {
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-User': '?1',
        'Sec-Fetch-Dest': 'document'
      }
    });

    this.page = await this.context.newPage();
    
    await this.applyStealthTechniques();
    await this.setupDOMListeners();
    
    return this.page;
  }

  async applyStealthTechniques() {
    await this.page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });

      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3, 4, 5],
      });

      Object.defineProperty(navigator, 'languages', {
        get: () => ['en-US', 'en'],
      });

      const originalQuery = window.navigator.permissions.query;
      window.navigator.permissions.query = (parameters) => (
        parameters.name === 'notifications' ?
          Promise.resolve({ state: Notification.permission }) :
          originalQuery(parameters)
      );

      window.chrome = {
        runtime: {},
      };

      Object.defineProperty(navigator, 'connection', {
        get: () => ({
          effectiveType: '4g',
          rtt: 100,
          downlink: 2.0
        }),
      });

      delete navigator.__proto__.webdriver;

      const getParameter = WebGLRenderingContext.getParameter;
      WebGLRenderingContext.prototype.getParameter = function(parameter) {
        if (parameter === 37445) {
          return 'Intel Inc.';
        }
        if (parameter === 37446) {
          return 'Intel(R) Iris(TM) Graphics 6100';
        }
        return getParameter(parameter);
      };

      ['height', 'width'].forEach(property => {
        const imageDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, property);
        Object.defineProperty(HTMLImageElement.prototype, property, {
          ...imageDescriptor,
          get: function() {
            if (this.complete && this.naturalHeight == 0) {
              return 16;
            }
            return imageDescriptor.get.apply(this);
          },
        });
      });

      const elementDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'attachShadow');
      Object.defineProperty(Element.prototype, 'attachShadow', {
        ...elementDescriptor,
        value: function attachShadow(options) {
          return elementDescriptor.value.apply(this, [options]);
        },
      });
    });
  }

  async setupDOMListeners() {
    await this.page.addInitScript(() => {
      document.addEventListener('click', (event) => {
        // Capturar el HTML en el momento del click desde el navegador
        const clickData = {
          type: 'click',
          target: event.target.tagName || 'unknown',
          className: event.target.className || '',
          id: event.target.id || '',
          text: event.target.textContent?.slice(0, 50) || '',
          x: event.clientX,
          y: event.clientY,
          timestamp: Date.now(),
          url: window.location.href,
          // Capturar el HTML completo en el momento del click
          html: document.documentElement.outerHTML,
          title: document.title,
          readyState: document.readyState,
          elementCount: document.querySelectorAll('*').length
        };
        
        window.sendClickToNode && window.sendClickToNode(clickData);
      }, true);
    });

    await this.page.exposeFunction('sendClickToNode', (clickData) => {
      this.handleClickEvent(clickData);
    });
  }

  handleClickEvent(clickData) {
    // Guardar el HTML del último click
    this.lastClickHTML = clickData.html;
    this.lastClickData = clickData;

    console.log('Click Event Detected:', {
      element: clickData.target,
      class: clickData.className,
      id: clickData.id,
      text: clickData.text,
      position: `(${clickData.x}, ${clickData.y})`,
      page: clickData.url,
      time: new Date(clickData.timestamp).toLocaleTimeString()
    });

    console.log('DOM Info at Click Time:', {
      title: clickData.title,
      readyState: clickData.readyState,
      elementCount: clickData.elementCount,
      htmlLength: clickData.html ? clickData.html.length : 0
    });

    // Guardar el HTML en un archivo con timestamp
    if (clickData.html) {
      this.saveHTMLToFile(clickData);
    }
  }

  saveHTMLToFile(clickData) {
    const fs = require('fs');
    const path = require('path');
    
    try {
      // Crear directorio si no existe
      const htmlDir = path.join(__dirname, 'html-captures');
      if (!fs.existsSync(htmlDir)) {
        fs.mkdirSync(htmlDir);
      }
      
      // Crear nombre de archivo con timestamp
      const timestamp = new Date(clickData.timestamp).toISOString().replace(/[:.]/g, '-');
      const filename = `click-${timestamp}.html`;
      const filepath = path.join(htmlDir, filename);
      
      // Guardar HTML
      fs.writeFileSync(filepath, clickData.html);
      
      console.log(`📄 HTML saved to: ${filepath}`);
      console.log(`📊 File size: ${(clickData.html.length / 1024).toFixed(2)} KB`);
      
    } catch (error) {
      console.log('Error saving HTML:', error.message);
    }
  }

  async visitPage(url) {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    console.log(`Navigating to: ${url}`);
    
    await this.page.goto(url, {
      waitUntil: 'networkidle',
      timeout: 30000
    });

    await this.page.waitForTimeout(1000);
    
    return {
      url: this.page.url(),
      title: await this.page.title()
    };
  }

  async getPageInfo() {
    if (!this.page) return null;
    
    return {
      url: this.page.url(),
      title: await this.page.title(),
      userAgent: await this.page.evaluate(() => navigator.userAgent),
      webdriver: await this.page.evaluate(() => navigator.webdriver),
      plugins: await this.page.evaluate(() => navigator.plugins.length),
      languages: await this.page.evaluate(() => navigator.languages)
    };
  }

  async getPageHTML() {
    if (!this.page) return null;
    try {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
      return await this.page.content();
    } catch (error) {
      console.log('Error getting HTML:', error.message);
      return null;
    }
  }

  async getInnerHTML(selector = 'body') {
    if (!this.page) return null;
    try {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
      return await this.page.innerHTML(selector);
    } catch (error) {
      console.log('Error getting innerHTML:', error.message);
      return null;
    }
  }

  async getOuterHTML(selector) {
    if (!this.page) return null;
    try {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
      return await this.page.evaluate((sel) => {
        const element = document.querySelector(sel);
        return element ? element.outerHTML : null;
      }, selector);
    } catch (error) {
      console.log('Error getting outerHTML:', error.message);
      return null;
    }
  }

  async getCurrentDOM() {
    if (!this.page) return null;
    try {
      await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 });
      return await this.page.evaluate(() => {
        return {
          html: document.documentElement.outerHTML,
          title: document.title,
          url: window.location.href,
          readyState: document.readyState,
          elementCount: document.querySelectorAll('*').length
        };
      });
    } catch (error) {
      console.log('Error getting DOM info:', error.message);
      return null;
    }
  }

  // Método más seguro para obtener HTML cuando lo necesites manualmente
  async getHTMLSafe() {
    if (!this.page) return null;
    
    try {
      // Esperar a que la página esté completamente cargada
      await this.page.waitForLoadState('networkidle', { timeout: 10000 });
      
      const html = await this.page.content();
      const info = await this.page.evaluate(() => ({
        title: document.title,
        url: window.location.href,
        readyState: document.readyState,
        elementCount: document.querySelectorAll('*').length
      }));
      
      return {
        html: html,
        info: info,
        length: html.length
      };
    } catch (error) {
      console.log('Error getting HTML safely:', error.message);
      return null;
    }
  }

  // Método para obtener información básica sin riesgo
  async getBasicInfo() {
    if (!this.page) return null;
    
    try {
      return {
        url: this.page.url(),
        title: await this.page.title().catch(() => 'Unknown'),
        timestamp: Date.now()
      };
    } catch (error) {
      console.log('Error getting basic info:', error.message);
      return null;
    }
  }

  // Obtener el HTML del último click
  getLastClickHTML() {
    return this.lastClickHTML;
  }

  // Obtener todos los datos del último click
  getLastClickData() {
    return this.lastClickData;
  }

  // Obtener estadísticas de clicks
  getClickStats() {
    if (!this.lastClickData) return null;
    
    return {
      hasData: !!this.lastClickData,
      htmlLength: this.lastClickHTML ? this.lastClickHTML.length : 0,
      lastClickTime: this.lastClickData ? new Date(this.lastClickData.timestamp) : null,
      elementCount: this.lastClickData ? this.lastClickData.elementCount : 0
    };
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

async function main() {
  const stealthBrowser = new StealthBrowser();
  
  try {
    console.log('Launching stealth browser...');
    await stealthBrowser.launch();
    
    console.log('Browser launched successfully!');
    console.log('You can now navigate to any page and interact with it.');
    console.log('Click events will be logged to the console.');
    console.log('Press Ctrl+C to exit');
    
    process.on('SIGINT', async () => {
      console.log('\nClosing browser...');
      await stealthBrowser.close();
      process.exit(0);
    });
    
    await new Promise(() => {});
    
  } catch (error) {
    console.error('Error:', error);
    await stealthBrowser.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = StealthBrowser;
