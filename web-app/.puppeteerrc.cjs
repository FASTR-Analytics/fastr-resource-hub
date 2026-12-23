// Keep Puppeteer's Chrome inside the project folder. On Render the home
// cache (~/.cache/puppeteer) filled at build time is gone at run time,
// so Marp's PDF export found no browser.
const { join } = require('path')

module.exports = {
  cacheDirectory: join(__dirname, '.cache', 'puppeteer'),
}
