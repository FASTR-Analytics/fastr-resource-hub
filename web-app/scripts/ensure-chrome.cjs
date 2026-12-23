// Render's Node runtime has no system browser, and Marp needs one for PDF
// export. Puppeteer's own download can be skipped when node_modules comes
// from Render's build cache, so install its Chrome explicitly there.
// Elsewhere (local dev, Docker) a browser is already available.
const { execSync } = require('child_process')

if (process.env.RENDER) {
  execSync('npx puppeteer browsers install chrome', { stdio: 'inherit' })
}
