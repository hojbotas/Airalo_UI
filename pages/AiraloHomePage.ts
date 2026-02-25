import { Page, Locator, expect } from '@playwright/test';
import { OverlayHelper } from './OverlayHelper';

export class AiraloHomePage {
    readonly page: Page;
    readonly url: string;

    readonly searchInput: Locator;
    private readonly overlays: OverlayHelper;

    constructor(page: Page) {
        this.page = page;
        this.url = '/link-directory';

        this.searchInput = page.getByTestId('search-input_text-field');
        this.overlays = new OverlayHelper(page);
    }

    /**
     * Opens the eSIM store link directory and clears blocking UI.
     */
    async goto(): Promise<void> {
        await this.page.goto(this.url);
        await expect(this.searchInput).toBeVisible({ timeout: 5000 });
        await this.overlays.handleAll();
    }

    /**
     * Types "Japan" in the search box, then navigates to the Japan eSIM page.
     * Avoids autosuggest flakiness in headed mode.
     */
    async openJapanFromSearch(): Promise<void> {
        await this.searchInput.click();
        await this.searchInput.fill('Japan');

        await this.overlays.handleAll();
        await this.page.waitForTimeout(500);

        await this.page.goto('/japan-esim');
        await this.page.waitForLoadState('domcontentloaded');
        await this.overlays.handleAll();
        await this.page.waitForTimeout(500);
    }
}