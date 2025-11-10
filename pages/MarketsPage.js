const { scrollUntilElementFound } = require('../utils/helpers');

class MarketsPage {
    constructor(driver) {
        this.driver = driver;
    }

    async clickMarketsTab() {
        let marketsTab;
        try {
            marketsTab = await this.driver.$('//android.view.ViewGroup[@content-desc="Markets"]');
            await marketsTab.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                marketsTab = await this.driver.$('~Markets');
                await marketsTab.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                marketsTab = await this.driver.$('~markets_tab');
                await marketsTab.waitForDisplayed({ timeout: 10000 });
            }
        }
        await marketsTab.click();
        await this.driver.pause(2000);
    }

    async selectCurrencyPair(pairName) {
        const pairElement = await scrollUntilElementFound(
            this.driver,
            `//android.widget.TextView[@resource-id="markets_currencyPriceCard_name_text" and @text="${pairName}"]`,
            15
        );

        if (!pairElement) {
            throw new Error(`${pairName} pair not found after scrolling`);
        }

        await pairElement.click();
        await this.driver.pause(3000);
        console.log(`${pairName} pair selected`);
    }

    async selectTimeframe(timeframe) {
        let timeframeButton;
        try {
            timeframeButton = await this.driver.$(`//android.view.ViewGroup[@content-desc="${timeframe}"]`);
            await timeframeButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                timeframeButton = await this.driver.$(`~${timeframe}`);
                await timeframeButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                timeframeButton = await this.driver.$(`~assetDetails_periodFilterList_item_${timeframe.toLowerCase()}`);
                await timeframeButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        await timeframeButton.click();
        await this.driver.pause(2000);
        console.log(`${timeframe} timeframe selected`);
    }

    async clickSellButton() {
        let sellButton;
        try {
            sellButton = await this.driver.$('//*[@resource-id="assetDetails_sell_button"]');
            await sellButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                sellButton = await this.driver.$('//android.widget.Button[@text="Sell" or contains(@text, "Sell")]');
                await sellButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                sellButton = await this.driver.$('//*[@content-desc="Sell" or contains(@content-desc, "Sell")]');
                await sellButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        await sellButton.click();
        await this.driver.pause(3000);
    }

    async selectAmount(amount) {
        const amountButton = await this.driver.$(`//android.widget.TextView[@text="${amount}"]`);
        await amountButton.waitForDisplayed({ timeout: 10000 });
        await amountButton.click();
        await this.driver.pause(1000);
    }

    async clickSellNow() {
        const sellNowButton = await this.driver.$('//android.widget.TextView[@text="Sell now"]');
        await sellNowButton.waitForDisplayed({ timeout: 10000 });
        await sellNowButton.click();
        await this.driver.pause(5000);
        console.log('Sell position created');
    }

    async createSellPosition(amount) {
        await this.clickSellButton();
        await this.selectAmount(amount);
        await this.clickSellNow();
    }
}

module.exports = MarketsPage;

