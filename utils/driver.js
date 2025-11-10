const { remote } = require('webdriverio');
const { launchAppWithMonkey, isAppInstalled } = require('./helpers');

let driver;

async function initializeDriver() {
    // Check if app is already installed
    const appInstalled = isAppInstalled('com.amega.fundix');

    if (!appInstalled) {
        console.log('App is not installed. The base APK requires split APKs to install.');
        console.log('Please ensure the app is installed on the emulator before running tests.');
        console.log('Attempting to connect anyway in case app is installed with a different package name...');
    }

    // Launch the app first
    await launchAppWithMonkey('com.amega.fundix');

    // Try to connect to the app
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

    return driver;
}

async function closeDriver() {
    if (driver) {
        await driver.deleteSession();
    }
}

function getDriver() {
    return driver;
}

module.exports = {
    initializeDriver,
    closeDriver,
    getDriver
};

