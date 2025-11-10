const { scrollDown } = require('../utils/helpers');

class ProfilePage {
    constructor(driver) {
        this.driver = driver;
    }

    async clickProfileIcon() {
        const profileIcon = await this.driver.$('//android.view.ViewGroup[@resource-id="headerAvatar"]/android.view.ViewGroup');
        await profileIcon.waitForDisplayed({ timeout: 10000 });
        await profileIcon.click();
        await this.driver.pause(2000);
    }

    async clickSignOut() {
        // Scroll down first to find Sign Out button (it's at the bottom of the Profile menu)
        await scrollDown(this.driver);
        
        const signOutButton = await this.driver.$('//android.widget.TextView[@text="Sign Out"]');
        await signOutButton.waitForDisplayed({ timeout: 10000 });
        await signOutButton.click();
        await this.driver.pause(2000);
    }

    async confirmLogout() {
        let confirmLogoutButton;
        try {
            confirmLogoutButton = await this.driver.$('//android.view.ViewGroup[@content-desc="Log out"]');
            await confirmLogoutButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            confirmLogoutButton = await this.driver.$('//*[@resource-id="logout_signOut_button"]');
            await confirmLogoutButton.waitForDisplayed({ timeout: 10000 });
        }
        await confirmLogoutButton.click();
        await this.driver.pause(3000);
    }

    async logout() {
        await this.clickProfileIcon();
        await this.clickSignOut();
        await this.confirmLogout();
        console.log('Logout completed');
    }
}

module.exports = ProfilePage;

