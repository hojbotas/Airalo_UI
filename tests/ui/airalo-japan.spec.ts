import { test, expect } from '../fixtures/airalo-fixtures';

test.describe('Airalo - Japan flow', () => {
    test(
        'searches Japan, selects 7 days unlimited, and verifies price vs Buy now',
        async ({ homePage, japanPage }) => {
            await homePage.goto();
            await homePage.openJapanFromSearch();

            await expect(japanPage.page).toHaveURL(/japan/i);

            await japanPage.openUnlimitedTab();
            const cardPrice = await japanPage.getSevenDayUnlimitedCardPrice();

            await japanPage.clickJapanUnlimited7Days();

            const buyNowPrice = await japanPage.getBuyNowPrice();
            await expect(buyNowPrice).toBe(cardPrice);
        }
    );
});