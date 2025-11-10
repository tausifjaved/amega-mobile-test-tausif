const { join } = require('path');

exports.config = {
    runner: 'local',
    port: 4723,
    path: '/',
    
    specs: [
        './test/**/*.js'
    ],
    
    maxInstances: 1,
    
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'emulator-5554',
        'appium:platformVersion': '15',
        'appium:app': join(__dirname, 'Fundix_base.apk'),
        'appium:automationName': 'UiAutomator2',
        'appium:noReset': false,
        'appium:fullReset': true,
        'appium:newCommandTimeout': 300,
        'appium:autoGrantPermissions': true
    }],
    
    logLevel: 'info',
    
    bail: 0,
    
    baseUrl: 'http://localhost',
    
    waitforTimeout: 10000,
    
    connectionRetryTimeout: 120000,
    
    connectionRetryCount: 3,
    
    framework: 'mocha',
    
    reporters: ['spec'],
    
    mochaOpts: {
        ui: 'bdd',
        timeout: 300000
    }
};

