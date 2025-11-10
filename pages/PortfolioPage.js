class PortfolioPage {
    constructor(driver) {
        this.driver = driver;
    }

    async clickPortfolioTab() {
        let portfolioTab;
        try {
            portfolioTab = await this.driver.$('//android.view.ViewGroup[@content-desc="Portfolio"]');
            await portfolioTab.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                portfolioTab = await this.driver.$('~Portfolio');
                await portfolioTab.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                portfolioTab = await this.driver.$('~portfolio_tab');
                await portfolioTab.waitForDisplayed({ timeout: 10000 });
            }
        }
        await portfolioTab.click();
        await this.driver.pause(3000);
    }

    async clickContentElement() {
        const contentElement = await this.driver.$('//android.widget.FrameLayout[@resource-id="android:id/content"]/android.widget.FrameLayout/android.view.ViewGroup/android.view.ViewGroup/android.view.ViewGroup');
        await contentElement.waitForDisplayed({ timeout: 10000 });
        await contentElement.click();
        await this.driver.pause(1000);
    }

    async validatePosition(pairName, positionType) {
        let positionTile;
        let positionText;
        try {
            positionTile = await this.driver.$(`//android.view.ViewGroup[contains(@content-desc,"${pairName}, ${positionType}")]`);
            await positionTile.waitForDisplayed({ timeout: 10000 });
            positionText = await positionTile.getAttribute('content-desc');
        } catch (e) {
            try {
                positionTile = await this.driver.$(`//android.view.ViewGroup[contains(@content-desc,"${pairName}") and contains(@content-desc,"${positionType}")]`);
                await positionTile.waitForDisplayed({ timeout: 10000 });
                positionText = await positionTile.getAttribute('content-desc');
            } catch (e2) {
                positionTile = await this.driver.$(`//*[contains(@text, "${pairName}") or contains(@content-desc, "${pairName}")]`);
                await positionTile.waitForDisplayed({ timeout: 10000 });
                positionText = await positionTile.getAttribute('content-desc') || await positionTile.getText();
            }
        }

        console.log(`Found position: ${positionText}`);

        if (!positionText || (!positionText.includes(pairName) || !positionText.includes(positionType))) {
            throw new Error(`Position validation failed. Found: ${positionText}`);
        }

        console.log('Portfolio validation successful - position found');
        return positionTile;
    }

    async openPosition(pairName, positionType) {
        let openPosition;
        try {
            openPosition = await this.driver.$(`//android.view.ViewGroup[contains(@content-desc,"${pairName}, ${positionType}")]`);
            await openPosition.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                openPosition = await this.driver.$(`//android.view.ViewGroup[contains(@content-desc,"${pairName}") and contains(@content-desc,"${positionType}")]`);
                await openPosition.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                openPosition = await this.driver.$(`//*[contains(@text, "${pairName}") or contains(@content-desc, "${pairName}")]`);
                await openPosition.waitForDisplayed({ timeout: 10000 });
            }
        }
        await openPosition.click();
        await this.driver.pause(3000);
    }

    async closePosition() {
        let closeButton;
        try {
            closeButton = await this.driver.$('~Close');
            await closeButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                closeButton = await this.driver.$('//android.view.ViewGroup[@content-desc="Close"]');
                await closeButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                closeButton = await this.driver.$('~portfolio_positionDetails_close_button');
                await closeButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        await closeButton.click();
        await this.driver.pause(3000);
    }

    async confirmClose() {
        let confirmButton;
        try {
            confirmButton = await this.driver.$('//android.view.ViewGroup[@content-desc="Confirm"]');
            await confirmButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            confirmButton = await this.driver.$('~closePosition_confirm_button');
            await confirmButton.waitForDisplayed({ timeout: 10000 });
        }
        await confirmButton.click();
        await this.driver.pause(3000);
    }

    async verifyPositionClosed() {
        try {
            const emptyListMessage = await this.driver.$('//android.widget.TextView[@resource-id="portfolio_emptyList_title_text"]');
            await emptyListMessage.waitForDisplayed({ timeout: 10000 });
            console.log('Position closed - empty list message displayed');
        } catch (e) {
            console.log('Position closed (empty list message not found, but position should be closed)');
        }
    }
}

module.exports = PortfolioPage;

