import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',               // your tests (e.g. tests/ui/airalo-japan.spec.ts)
    timeout: 30 * 1000,

    use: {
        baseURL: 'https://www.airalo.com',
        headless: true,
        trace: 'on-first-retry',        // keep for debugging
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],

    // --- REPORTERS ---
    reporter: [
        ['list'],                                   // console output
        ['html',  { outputFolder: 'playwright-report', open: 'never' }],
        ['junit', { outputFile: 'test-results/results.xml' }],
    ],
});