import { test as base, expect } from '@playwright/test';
import { AiraloHomePage } from '../../pages/AiraloHomePage';
import { JapanEsimPage } from '../../pages/JapanEsimPage';

type AiraloFixtures = {
    homePage: AiraloHomePage;
    japanPage: JapanEsimPage;
};

export const test = base.extend<AiraloFixtures>({
    homePage: async ({ page }, use) => {
        const homePage = new AiraloHomePage(page);
        await use(homePage);
    },

    japanPage: async ({ page }, use) => {
        const japanPage = new JapanEsimPage(page);
        await use(japanPage);
    },
});

export { expect };