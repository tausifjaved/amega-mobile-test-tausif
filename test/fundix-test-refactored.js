const { initializeDriver, closeDriver } = require('../utils/driver');
const LoginPage = require('../pages/LoginPage');
const MarketsPage = require('../pages/MarketsPage');
const PortfolioPage = require('../pages/PortfolioPage');
const ProfilePage = require('../pages/ProfilePage');

describe('Fundix Mobile App Test Suite', function() {
    this.timeout(300000);

    let driver;
    let loginPage;
    let marketsPage;
    let portfolioPage;
    let profilePage;

    before(async function() {
        driver = await initializeDriver();
        loginPage = new LoginPage(driver);
        marketsPage = new MarketsPage(driver);
        portfolioPage = new PortfolioPage(driver);
        profilePage = new ProfilePage(driver);
    });

    after(async function() {
        await closeDriver();
    });

    it('Should login with provided credentials', async function() {
        console.log('Step 1: Logging in with provided credentials');
        await loginPage.login('aisana.b+1@amegacorp.com', 'Tester01');
    });

    it('Should navigate to Markets and select USDJPY pair', async function() {
        console.log('Step 2: Navigating to Markets and selecting USDJPY');
        await marketsPage.clickMarketsTab();
        await marketsPage.selectCurrencyPair('USDJPY');
    });

    it('Should select 1H timeframe', async function() {
        console.log('Step 3: Selecting 1H timeframe');
        await marketsPage.selectTimeframe('1H');
    });

    it('Should create a sell position with amount 5000', async function() {
        console.log('Step 4: Creating sell position with amount 5000');
        await marketsPage.createSellPosition('5,000');
    });

    it('Should validate position in Portfolio', async function() {
        console.log('Step 5: Validating position in Portfolio');
        await portfolioPage.clickPortfolioTab();
        await portfolioPage.clickContentElement();
        await portfolioPage.validatePosition('USDJPY', 'Sell');
    });

    it('Should open position and close it', async function() {
        console.log('Step 6: Opening position and closing it');
        await portfolioPage.openPosition('USDJPY', 'Sell');
        await portfolioPage.closePosition();
        await portfolioPage.confirmClose();
        await portfolioPage.verifyPositionClosed();
        console.log('Position closed successfully');
    });

    it('Should logout from the app', async function() {
        console.log('Step 7: Logging out from the app');
        await profilePage.logout();
    });
});

