import { defineConfig, devices } from '@playwright/test'

// Uses the Chrome already on your machine, so no browser download is needed.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome' },
  webServer: [
    { command: 'npm run build && npx next start -p 4173', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 180000 },
    // A dev server with a contact endpoint set, for exercising delivery states against a mocked service.
    {
      command: 'npx next dev -p 4174',
      url: 'http://localhost:4174',
      reuseExistingServer: true,
      timeout: 180000,
      env: { NEXT_PUBLIC_CONTACT_ENDPOINT: 'https://forms.example.test/contact' },
    },
  ],
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' }, testMatch: /mobile/ },
  ],
})
