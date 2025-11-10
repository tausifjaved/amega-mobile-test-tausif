# Fundix Mobile App Test Automation

Appium test automation for the Fundix mobile app using JavaScript and WebDriverIO.

## Demo

Here's a quick demo of the test automation in action:

<video width="800" controls>
  <source src="amega-mobile-automation-recording.mov" type="video/quicktime">
  Your browser does not support the video tag.
</video>

## What This Does

The test suite automates the following flow:
1. Logs in with test credentials
2. Navigates to Markets and selects USDJPY pair
3. Selects 1H timeframe
4. Creates a sell position with amount 5000
5. Validates the position in Portfolio
6. Closes the position
7. Logs out

## Quick Start

### Prerequisites
- Node.js (v14+)
- Appium Server
- Android SDK
- Android Emulator running (or physical device)

### Setup

1. Install dependencies:
```bash
npm install
```

2. Install Appium and drivers:
```bash
npm install -g appium
appium driver install uiautomator2
```

3. Start Appium server:
```bash
appium
```

4. Make sure your Android emulator is running (device name: `emulator-5554`)

5. Install the Fundix app on the emulator. The `Fundix_base.apk` in this repo is a base APK, so you'll need to install the complete app from Google Play Store or use a complete APK file.

### Running Tests

Run the original test suite:
```bash
npm test
```

Or run the refactored version with Page Object Model:
```bash
npm run test:refactored
```

## Project Structure

The project includes both a monolithic approach and a modular Page Object Model structure:

```
├── pages/              # Page Object Models
│   ├── LoginPage.js
│   ├── MarketsPage.js
│   ├── PortfolioPage.js
│   └── ProfilePage.js
├── utils/              # Helper functions
│   ├── driver.js
│   └── helpers.js
└── test/
    ├── fundix-test.js           # Original test
    └── fundix-test-refactored.js # POM version
```

The modular approach uses Page Object Models for better code organization and maintainability. Each screen has its own class with reusable methods.

## Configuration

Update the device name and platform version in the test files if needed:
- Device: `emulator-5554`
- Platform: Android 15

## Troubleshooting

**App not installing?** The base APK requires split APKs. Install the complete app from Play Store or use a full APK.

**Element not found?** Use Appium Inspector to verify locators. The tests use multiple fallback strategies.

**Connection issues?** Make sure Appium server is running on port 4723 and your emulator is connected.

## Notes

- Test timeout is set to 5 minutes
- Multiple locator strategies are used for reliability
- The code includes proper wait times and error handling
