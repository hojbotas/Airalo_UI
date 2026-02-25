import { Page, Locator, expect } from '@playwright/test';
import { OverlayHelper } from './OverlayHelper';

export class JapanEsimPage {
    readonly page: Page;

    readonly unlimitedTab: Locator;
    readonly japanUnlimited7DaysButton: Locator;
    readonly buyNowButton: Locator;
    readonly buyNowPrice: Locator;
    readonly sevenDayUnlimitedPrice: Locator;

    private readonly overlays: OverlayHelper;

    constructor(page: Page) {
        this.page = page;

        this.unlimitedTab = page.getByRole('tab', { name: 'Unlimited' });

        this.japanUnlimited7DaysButton = page.getByRole('button', {
            name: 'Select Unlimited - 7 days for 24.00 €.',
        });

        this.buyNowButton = page.getByRole('button', { name: 'Buy now' });

        // Price element inside the Buy now dialog for the selected package
        this.buyNowPrice = page.getByRole('dialog').getByTestId('price_amount');

        // Price span inside the 7‑day Unlimited button/card
        this.sevenDayUnlimitedPrice =
            this.japanUnlimited7DaysButton.getByTestId('price_amount');

        this.overlays = new OverlayHelper(page);
    }

    /**
     * Extracts a numeric price (e.g. "24.00") from text like "24.00 €".
     */
    private extractPriceNumber(text: string): string {
        const match = text.match(/\d+([.,]\d+)?/);
        return match ? match[0].replace(',', '.') : '';
    }

    /**
     * Opens the "Unlimited" tab.
     */
    async openUnlimitedTab(): Promise<void> {
        await this.overlays.handleAll();

        await expect(this.unlimitedTab).toBeVisible({ timeout: 5000 });
        await this.unlimitedTab.click();

        await this.page.waitForTimeout(500);
    }

    /**
     * Returns the price shown on the 7‑day Unlimited package card.
     * Uses the price span inside that specific button.
     */
    async getSevenDayUnlimitedCardPrice(): Promise<string> {
        await this.overlays.handleAll();

        await expect(this.sevenDayUnlimitedPrice).toBeVisible({ timeout: 5000 });

        const raw = (await this.sevenDayUnlimitedPrice.textContent())?.trim() ?? '';
        const price = this.extractPriceNumber(raw);

        if (!price) {
            throw new Error(
                `Could not extract price from 7-day Unlimited price element: "${raw}"`
            );
        }

        return price;
    }

    /**
     * Clicks the "Select Unlimited - 7 days for 24.00 €." package.
     */
    async clickJapanUnlimited7Days(): Promise<void> {
        await this.overlays.handleAll();

        await expect(this.japanUnlimited7DaysButton).toBeVisible({ timeout: 5000 });
        await this.japanUnlimited7DaysButton.click();

        await this.page.waitForTimeout(1000);
    }

    /**
     * Returns the price displayed in the Buy now dialog for the selected package.
     */
    async getBuyNowPrice(): Promise<string> {
        await this.overlays.handleAll();

        await expect(this.buyNowButton).toBeVisible({ timeout: 5000 });
        await expect(this.buyNowPrice).toBeVisible({ timeout: 5000 });

        const raw = (await this.buyNowPrice.textContent()) ?? '';
        const price = this.extractPriceNumber(raw);

        if (!price) {
            throw new Error(
                `Could not extract price from buy-now price element: "${raw}"`
            );
        }

        return price;
    }
}