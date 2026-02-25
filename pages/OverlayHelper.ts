import { Page, Locator } from '@playwright/test';

/**
 * Handles overlays that can block user interactions:
 * - Cookie consent banner
 * - CleverTap / wzrk marketing modal
 */
export class OverlayHelper {
    readonly page: Page;

    private readonly acceptPopupButton: Locator;
    private readonly marketingWrapper: Locator;

    constructor(page: Page) {
        this.page = page;

        this.acceptPopupButton = page.getByRole('button', {
            name: 'Accept',
            exact: true,
        });

        this.marketingWrapper = page.locator('#wzrk_wrapper');
    }

    /**
     * Clears any overlays that might interfere with user actions.
     */
    async handleAll(): Promise<void> {
        await this.closeCookieBannerIfPresent();
        await this.closeMarketingModalIfPresent();
    }

    async closeCookieBannerIfPresent(): Promise<void> {
        try {
            if (await this.acceptPopupButton.isVisible()) {
                await this.acceptPopupButton.click();
                await this.page.waitForTimeout(200);
            }
        } catch {
            // Banner not present or already gone.
        }
    }

    async closeMarketingModalIfPresent(): Promise<void> {
        const wrapper = this.marketingWrapper;

        const appears = await wrapper
            .waitFor({ state: 'visible', timeout: 2000 })
            .then(() => true)
            .catch(() => false);

        if (!appears) return;

        const closeButton = wrapper.getByRole('button').first();
        await closeButton.click();

        await wrapper.waitFor({ state: 'hidden', timeout: 5000 });
    }
}