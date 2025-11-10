class LoginPage {
    constructor(driver) {
        this.driver = driver;
    }

    async clickSignInButton() {
        try {
            const signInButton = await this.driver.$('//android.view.ViewGroup[@content-desc="Sign in"]');
            await signInButton.waitForDisplayed({ timeout: 10000 });
            await signInButton.click();
            console.log('Clicked Sign in button');
            await this.driver.pause(5000);
            return true;
        } catch (e) {
            console.log('Sign in button not found, assuming already on login screen');
            return false;
        }
    }

    async enterEmail(email) {
        const emailField = await this.driver.$('//android.widget.EditText[@resource-id="login_email_input"]');
        await emailField.waitForDisplayed({ timeout: 15000 });
        await emailField.clearValue();
        await emailField.setValue(email);
        await this.driver.pause(1000);
    }

    async enterPassword(password) {
        const passwordField = await this.driver.$('//android.widget.EditText[@resource-id="login_password_input"]');
        await passwordField.waitForDisplayed({ timeout: 15000 });
        await passwordField.clearValue();
        await passwordField.setValue(password);
    }

    async clickContinue() {
        let continueButton;
        try {
            continueButton = await this.driver.$('~Continue');
            await continueButton.waitForDisplayed({ timeout: 10000 });
        } catch (e) {
            try {
                continueButton = await this.driver.$('//android.view.ViewGroup[@content-desc="Continue"]');
                await continueButton.waitForDisplayed({ timeout: 10000 });
            } catch (e2) {
                continueButton = await this.driver.$('~login_button');
                await continueButton.waitForDisplayed({ timeout: 10000 });
            }
        }
        await continueButton.click();
        await this.driver.pause(5000);
    }

    async login(email, password) {
        await this.clickSignInButton();
        await this.enterEmail(email);
        await this.enterPassword(password);
        await this.clickContinue();
        console.log('Login completed');
    }
}

module.exports = LoginPage;

