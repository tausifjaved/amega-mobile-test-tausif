const { execSync } = require('child_process');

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

// Helper function to scroll down
async function scrollDown(driver, startYPercent = 0.7, endYPercent = 0.3) {
    const size = await driver.getWindowSize();
    const startX = size.width / 2;
    const startY = size.height * startYPercent;
    const endY = size.height * endYPercent;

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

module.exports = {
    launchAppWithMonkey,
    isAppInstalled,
    scrollUntilElementFound,
    scrollDown
};

