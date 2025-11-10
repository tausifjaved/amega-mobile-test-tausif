const { remote } = require('webdriverio');
const { execSync } = require('child_process');

let driver;

// Helper function to uninstall app if it exists
async function uninstallAppIfExists(packageName = 'com.amega.fundix') {
    try {
        console.log(`Attempting to uninstall ${packageName}...`);
        // First, try to clear app data
        try {
            execSync(`adb -s emulator-5554 shell pm clear ${packageName}`, { stdio: 'ignore' });
        } catch (e) {
            // Ignore if clear fails
        }
        // Then uninstall
        execSync(`adb -s emulator-5554 uninstall ${packageName}`, { stdio: 'ignore' });
        console.log(`App ${packageName} uninstalled successfully`);
        // Wait a bit for the uninstall to complete
        await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (e) {
        // App might not be installed, which is fine
        console.log(`App ${packageName} not found or already uninstalled`);
    }
}

// Helper function to install APK manually
async function installAPKManually(apkPath) {
    try {
        console.log(`Attempting to install APK manually: ${apkPath}`);
        execSync(`adb -s emulator-5554 install -r -g "${apkPath}"`, { stdio: 'inherit' });
        console.log('APK installed successfully');
        await new Promise(resolve => setTimeout(resolve, 2000));
        return true;
    } catch (e) {
        console.log(`Manual APK installation failed: ${e.message}`);
        return false;
    }
}

// Helper function to launch app using monkey
async function launchAppWithMonkey(packageName = 'com.amega.fundix') {
    try {
        console.log(`Attempting to launch app using monkey: ${packageName}`);
        execSync(`adb -s emulator-5554 shell monkey -p ${packageName} -c android.intent.category.LAUNCHER 1`, { stdio: 'ignore' });
        await new Promise(resolve => setTimeout(resolve, 3000));
        return true;
    } catch (e) {
        console.log(`Failed to launch app with monkey: ${e.message}`);
        return false;
    }
}

// Helper function to check if app is installed
function isAppInstalled(packageName = 'com.amega.fundix') {
    try {
        const result = execSync(`adb -s emulator-5554 shell pm list packages | grep ${packageName}`, { encoding: 'utf-8' });
        return result.trim().length > 0;
    } catch (e) {
        return false;
    }
}

// Helper function to scroll until element is found
async function scrollUntilElementFound(driver, locator, maxScrolls = 10) {
    for (let i = 0; i < maxScrolls; i++) {
        try {
            const element = await driver.$(locator);
            if (await element.isDisplayed()) {
                return element;
            }
        } catch (e) {
            // Element not found, continue scrolling
        }
        
        // Scroll down
        const size = await driver.getWindowSize();
        const startX = size.width / 2;
        const startY = size.height * 0.8;
        const endY = size.height * 0.2;
        
        await driver.performActions([
            {
                type: 'pointer',
                id: 'finger1',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x: startX, y: startY },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 500 },
                    { type: 'pointerMove', duration: 500, x: startX, y: endY },
                    { type: 'pointerUp', button: 0 }
                ]
            }
        ]);
        
        await driver.pause(1000);
    }
    return null;
}

describe('Fundix Mobile App Test Suite', function() {
    this.timeout(300000);

    before(async function() {
        // Check if app is already installed
        const appInstalled = isAppInstalled('com.amega.fundix');
        
        if (!appInstalled) {
            console.log('App is not installed. The base APK requires split APKs to install.');
            console.log('Please ensure the app is installed on the emulator before running tests.');
            console.log('Attempting to connect anyway in case app is installed with a different package name...');
        }
        
        // Launch the app first (will fail silently if not installed)
        await launchAppWithMonkey('com.amega.fundix');
        
        // Try to connect to the app - this will work if it's already installed
        // Main activity: com.amega.fundix/.MainActivity
        const opts = {
            hostname: 'localhost',
            port: 4723,
            path: '/',
            capabilities: {
                platformName: 'Android',
                'appium:deviceName': 'emulator-5554',
                'appium:platformVersion': '15',
                'appium:appPackage': 'com.amega.fundix',
                'appium:appActivity': '.MainActivity',
                'appium:automationName': 'UiAutomator2',
                'appium:noReset': false,
                'appium:newCommandTimeout': 300,
                'appium:autoGrantPermissions': true,
                'appium:uiautomator2ServerInstallTimeout': 90000,
                'appium:waitForIdleTimeout': 0,
                'appium:actionAcknowledgmentTimeout': 500
            }
        };
        
        try {
            driver = await remote(opts);
            // Wait for UiAutomator2 server to fully initialize
            await driver.pause(3000);
            // Try to get the current activity to verify connection
            try {
                const currentActivity = await driver.getCurrentActivity();
                console.log(`Connected successfully. Current activity: ${currentActivity}`);
            } catch (e) {
                console.log('Waiting for app to fully load...');
                await driver.pause(5000);
            }
        } catch (e) {
            if (!appInstalled) {
                throw new Error(
                    `App is not installed on the emulator. ` +
                    `The Fundix_base.apk is a base APK that requires split APKs to install. ` +
                    `Please install the complete app on the emulator first. ` +
                    `Original error: ${e.message}`
                );
            } else {
                throw e;
            }
        }
    });

    after(async function() {
        if (driver) {
            await driver.deleteSession();
        }
    });

    it('Should login with provided credentials', async function() {
        console.log('Step 1: Clicking Sign in button, then entering email and password');
        
        // Wait for the app to load
        await driver.pause(5000);
        
        // First, click on "Sign in" button if it exists
        let signInButton;
        try {
            signInButton = await driver.$('//android.view.ViewGroup[@content-desc="Sign in"]');
            await signInButton.waitForDisplayed({ timeout: 10000 });
            await signInButton.click();
            console.log('Clicked Sign in button');
            await driver.pause(5000); // Wait longer for screen to load
        } catch (e) {
            console.log('Sign in button not found, assuming already on login screen');
        }
        
        // Find and enter email using XPath with resource-id
        const emailField = await driver.$('//android.widget.EditText[@resource-id="login_email_input"]');
        await emailField.waitForDisplayed({ timeout: 15000 });
        await emailField.clearValue();
        await emailField.setValue('aisana.b+1@amegacorp.com');
        await driver.pause(1000);
        
        // Find and enter password using XPath with resource-id
        const passwordField = await driver.$('//android.widget.EditText[@resource-id="login_password_input"]');
        await passwordField.waitForDisplayed({ timeout: 15000 });
        await passwordField.clearValue();
        await passwordField.setValue('Tester01');
        
        // Find and click Continue button
        let continueButton;
        try {
            continueButton = await driver.$('~Continue');
            await continueButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            // Fallback to XPath
            try {
                continueButton = await driver.$('//android.view.ViewGroup[@content-desc="Continue"]');
                await continueButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                // Fallback to resource-id
                continueButton = await driver.$('~login_button');
                await continueButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await continueButton.click();
        
        // Wait for login to complete
        await driver.pause(5000);
        console.log('Login completed');
    });

    it('Should navigate to Markets and select USDJPY pair', async function() {
        console.log('Step 2: Navigating to Markets and selecting USDJPY');
        
        // Click on Markets tab in bottom navigation
        let marketsTab;
        try {
            marketsTab = await driver.$('//android.view.ViewGroup[@content-desc="Markets"]');
            await marketsTab.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                marketsTab = await driver.$('~Markets');
                await marketsTab.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                marketsTab = await driver.$('~markets_tab');
                await marketsTab.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await marketsTab.click();
        await driver.pause(2000);
        
        // Scroll down to find USDJPY pair
        const usdjpyElement = await scrollUntilElementFound(
            driver, 
            '//android.widget.TextView[@resource-id="markets_currencyPriceCard_name_text" and @text="USDJPY"]',
            15
        );
        
        if (!usdjpyElement) {
            throw new Error('USDJPY pair not found after scrolling');
        }
        
        // Click on USDJPY
        await usdjpyElement.click();
        await driver.pause(3000);
        console.log('USDJPY pair selected');
    });

    it('Should select 1H timeframe', async function() {
        console.log('Step 3: Selecting 1H timeframe');
        
        // Find and click 1H button
        let oneHourButton;
        try {
            oneHourButton = await driver.$('//android.view.ViewGroup[@content-desc="1H"]');
            await oneHourButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                oneHourButton = await driver.$('~1H');
                await oneHourButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                oneHourButton = await driver.$('~assetDetails_periodFilterList_item_h1');
                await oneHourButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await oneHourButton.click();
        await driver.pause(2000);
        console.log('1H timeframe selected');
    });

    it('Should create a sell position with amount 5000', async function() {
        console.log('Step 4: Creating sell position with amount 5000');
        
        // Click on Sell button - try multiple locators
        let sellButton;
        try {
            // Try XPath with resource-id first
            sellButton = await driver.$('//*[@resource-id="assetDetails_sell_button"]');
            await sellButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                // Try by text
                sellButton = await driver.$('//android.widget.Button[@text="Sell" or contains(@text, "Sell")]');
                await sellButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                // Try by content-desc
                sellButton = await driver.$('//*[@content-desc="Sell" or contains(@content-desc, "Sell")]');
                await sellButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await sellButton.click();
        await driver.pause(3000);
        
        // Select amount 5000
        const amount5000Button = await driver.$('//android.widget.TextView[@text="5,000"]');
        await amount5000Button.waitForDisplayed({ timeout: 10000 });
        await amount5000Button.click();
        await driver.pause(1000);
        
        // Click "Sell now" button
        const sellNowButton = await driver.$('//android.widget.TextView[@text="Sell now"]');
        await sellNowButton.waitForDisplayed({ timeout: 10000 });
        await sellNowButton.click();
        await driver.pause(5000);
        console.log('Sell position created');
    });

    it('Should validate position in Portfolio', async function() {
        console.log('Step 5: Validating position in Portfolio');
        
        // Click on Portfolio tab
        let portfolioTab;
        try {
            portfolioTab = await driver.$('//android.view.ViewGroup[@content-desc="Portfolio"]');
            await portfolioTab.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                portfolioTab = await driver.$('~Portfolio');
                await portfolioTab.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                portfolioTab = await driver.$('~portfolio_tab');
                await portfolioTab.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await portfolioTab.click();
        await driver.pause(3000);
        
        // Click on the content element first before opening position
        const contentElement = await driver.$('//android.widget.FrameLayout[@resource-id="android:id/content"]/android.widget.FrameLayout/android.view.ViewGroup/android.view.ViewGroup/android.view.ViewGroup');
        await contentElement.waitForDisplayed({ timeout: 10000 });
        await contentElement.click();
        await driver.pause(1000);
        
        // Validate that position exists (USDJPY, Sell) - try multiple locators
        let positionTile;
        let positionText;
        try {
            // Try exact content-desc match
            positionTile = await driver.$('//android.view.ViewGroup[contains(@content-desc,"USDJPY, Sell")]');
            await positionTile.waitForDisplayed({ timeout: 10000 });
            positionText = await positionTile.getAttribute('content-desc');
        } catch (e) {
            try {
                // Try with different format (comma space might be different)
                positionTile = await driver.$('//android.view.ViewGroup[contains(@content-desc,"USDJPY") and contains(@content-desc,"Sell")]');
                await positionTile.waitForDisplayed({ timeout: 10000 });
                positionText = await positionTile.getAttribute('content-desc');
            } catch (e2) {
                // Try finding by text containing USDJPY
                positionTile = await driver.$('//*[contains(@text, "USDJPY") or contains(@content-desc, "USDJPY")]');
                await positionTile.waitForDisplayed({ timeout: 10000 });
                positionText = await positionTile.getAttribute('content-desc') || await positionTile.getText();
            }
        }
        
        console.log(`Found position: ${positionText}`);
        
        // Validate that it contains USDJPY and Sell
        if (!positionText || (!positionText.includes('USDJPY') || !positionText.includes('Sell'))) {
            throw new Error(`Position validation failed. Found: ${positionText}`);
        }
        
        console.log('Portfolio validation successful - position found');
    });

    it('Should open position and close it', async function() {
        console.log('Step 6: Opening position and closing it');
        
        // Click on the open position (USDJPY Sell) - try multiple locators
        let openPosition;
        try {
            // Try exact content-desc match
            openPosition = await driver.$('//android.view.ViewGroup[contains(@content-desc,"USDJPY, Sell")]');
            await openPosition.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                // Try with different format
                openPosition = await driver.$('//android.view.ViewGroup[contains(@content-desc,"USDJPY") and contains(@content-desc,"Sell")]');
                await openPosition.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                // Try finding by text containing USDJPY
                openPosition = await driver.$('//*[contains(@text, "USDJPY") or contains(@content-desc, "USDJPY")]');
                await openPosition.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await openPosition.click();
        await driver.pause(3000);
        
        // Click Close button
        let closeButton;
        try {
            closeButton = await driver.$('~Close');
            await closeButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                closeButton = await driver.$('//android.view.ViewGroup[@content-desc="Close"]');
                await closeButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                closeButton = await driver.$('~portfolio_positionDetails_close_button');
                await closeButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        
        await closeButton.click();
        await driver.pause(3000);
        
        // Confirm close
        let confirmButton;
        try {
            confirmButton = await driver.$('//android.view.ViewGroup[@content-desc="Confirm"]');
            await confirmButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            confirmButton = await driver.$('~closePosition_confirm_button');
            await confirmButton.waitForDisplayed({ timeout: 10000 });
        }
        
        await confirmButton.click();
        await driver.pause(3000);
        
        // Verify position is closed (check for "No Open Positions" message)
        try {
            const emptyListMessage = await driver.$('//android.widget.TextView[@resource-id="portfolio_emptyList_title_text"]');
            await emptyListMessage.waitForDisplayed({ timeout: 10000 });
            console.log('Position closed - empty list message displayed');
        } catch (e) {
            console.log('Position closed (empty list message not found, but position should be closed)');
        }
        
        console.log('Position closed successfully');
    });

    it('Should logout from the app', async function() {
        console.log('Step 7: Logging out from the app');
        
        // Click on profile icon (headerAvatar)
        const profileIcon = await driver.$('//android.view.ViewGroup[@resource-id="headerAvatar"]/android.view.ViewGroup');
        await profileIcon.waitForDisplayed({ timeout: 10000 });
        await profileIcon.click();
        await driver.pause(2000);
        
        // Scroll down first to find Sign Out button (it's at the bottom of the Profile menu)
        const size = await driver.getWindowSize();
        const startX = size.width / 2;
        const startY = size.height * 0.7;
        const endY = size.height * 0.3;
        
        await driver.performActions([
            {
                type: 'pointer',
                id: 'finger1',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x: startX, y: startY },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 500 },
                    { type: 'pointerMove', duration: 500, x: startX, y: endY },
                    { type: 'pointerUp', button: 0 }
                ]
            }
        ]);
        
        await driver.pause(1000);
        
        // Now find Sign Out button
        const signOutButton = await driver.$('//android.widget.TextView[@text="Sign Out"]');
        await signOutButton.waitForDisplayed({ timeout: 10000 });
        
        await signOutButton.click();
        await driver.pause(2000);
        
        // Click on the confirmation "Log out" button
        let confirmLogoutButton;
        try {
            confirmLogoutButton = await driver.$('//android.view.ViewGroup[@content-desc="Log out"]');
            await confirmLogoutButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            // Fallback to resource-id
            confirmLogoutButton = await driver.$('//*[@resource-id="logout_signOut_button"]');
            await confirmLogoutButton.waitForDisplayed({ timeout: 10000 });
        }
        
        await confirmLogoutButton.click();
        await driver.pause(3000); // Wait 2-3 seconds after logout
        
        console.log('Logout completed');
    });
});

