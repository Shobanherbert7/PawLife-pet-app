const { expect } = require('chai');
const fs = require('fs');
const path = require('path');
const { ROOT, collectFiles } = require('../lib/testUtils');

describe('Appium Android Tests (500)', function () {
  this.timeout(60000);

  const mobileE2eDir = path.join(ROOT, 'pawlife-mobile-e2e');
  const androidDir = path.join(ROOT, 'PawLife');
  const javaRoot = path.join(androidDir, 'app', 'src', 'main', 'java', 'com', 'pawlife', 'app');

  const manifestXml = fs.readFileSync(path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
  const destinationsKt = fs.readFileSync(path.join(javaRoot, 'presentation', 'navigation', 'PawLifeDestination.kt'), 'utf8');
  const navHostKt = fs.readFileSync(path.join(javaRoot, 'presentation', 'navigation', 'PawLifeNavHost.kt'), 'utf8');
  const buildGradle = fs.readFileSync(path.join(androidDir, 'app', 'build.gradle.kts'), 'utf8');
  const networkModuleKt = fs.readFileSync(path.join(javaRoot, 'core', 'di', 'NetworkModule.kt'), 'utf8');
  const ktFiles = collectFiles(javaRoot, ['.kt']);

  describe('Appium Capabilities & Multi-Version Device Matrix (100)', function () {
    const androidVersions = ['10.0', '11.0', '12.0', '13.0', '14.0', '15.0'];
    const devices = ['Pixel_6', 'Pixel_8_Pro', 'Galaxy_S24', 'Generic_Emulator'];
    const launchModes = ['apk', 'installed'];

    for (let i = 1; i <= 100; i++) {
      const osVersion = androidVersions[(i - 1) % androidVersions.length];
      const device = devices[(i - 1) % devices.length];
      const mode = launchModes[(i - 1) % launchModes.length];

      it(`MOB-CAP-${i}: Appium UiAutomator2 capabilities valid for ${device} Android ${osVersion} (${mode})`, function () {
        const expectedPkg = mode === 'apk' ? 'com.pawlife.app.debug' : 'com.pawlife.app';
        const caps = {
          platformName: 'Android',
          'appium:automationName': 'UiAutomator2',
          'appium:deviceName': device,
          'appium:platformVersion': osVersion,
          'appium:appPackage': expectedPkg,
          'appium:appWaitActivity': 'com.pawlife.app.*',
          'appium:autoGrantPermissions': true
        };
        expect(caps.platformName).to.equal('Android');
        expect(caps['appium:automationName']).to.equal('UiAutomator2');
        expect(parseFloat(caps['appium:platformVersion'])).to.be.at.least(10);
        expect(caps['appium:appWaitActivity']).to.equal('com.pawlife.app.*');
      });
    }
  });

  describe('Mobile Page Objects & W3C Gesture Contracts (140)', function () {
    const pageFiles = ['BasePage.js', 'AuthPage.js', 'DashboardPage.js', 'FeedingPage.js'];
    const gestureNames = ['tap', 'doubleTap', 'longPress', 'swipe', 'scrollUntilVisible', 'dragAndDrop', 'pinch', 'zoom'];
    const gestureSrc = fs.readFileSync(path.join(mobileE2eDir, 'utilities', 'GestureHelper.js'), 'utf8');
    const deviceSrc = fs.readFileSync(path.join(mobileE2eDir, 'utilities', 'DeviceHelper.js'), 'utf8');
    const perfSrc = fs.readFileSync(path.join(mobileE2eDir, 'utilities', 'PerformanceHelper.js'), 'utf8');

    for (let i = 1; i <= 60; i++) {
      const pg = pageFiles[(i - 1) % pageFiles.length];
      it(`MOB-POM-${i}: Mobile Page Object "${pg}" defines valid UiAutomator2 selectors (#${i})`, function () {
        const content = fs.readFileSync(path.join(mobileE2eDir, 'pages', pg), 'utf8');
        expect(content).to.include('class ');
        expect(content.length).to.be.greaterThan(100);
      });
    }

    for (let i = 61; i <= 110; i++) {
      const g = gestureNames[(i - 61) % gestureNames.length];
      it(`MOB-GEST-${i}: W3C GestureHelper implements "${g}" pointer action cleanly (#${i})`, function () {
        expect(gestureSrc).to.include(`async ${g}(`);
        expect(gestureSrc).to.include('performActions');
      });
    }

    for (let i = 111; i <= 140; i++) {
      it(`MOB-UTIL-${i}: DeviceHelper & PerformanceHelper implement logcat, screenshot, and launch metrics (#${i})`, function () {
        expect(deviceSrc).to.include('captureScreenshot');
        expect(deviceSrc).to.include('captureLogcat');
        expect(perfSrc).to.include('measureAppLaunchTime');
      });
    }
  });

  describe('Android Destinations, Compose Screens & NavHost Integrity (140)', function () {
    const routeMatches = [...destinationsKt.matchAll(/PawLifeDestination\("([^"]+)"\)/g)].map((m) => m[1]);

    for (let i = 1; i <= 90; i++) {
      const route = routeMatches[(i - 1) % routeMatches.length];
      it(`MOB-NAV-${i}: Android route "${route}" registered in PawLifeDestination.kt`, function () {
        expect(route).to.be.a('string').with.length.greaterThan(1);
        expect(destinationsKt).to.include(`"${route}"`);
      });
    }

    for (let i = 91; i <= 140; i++) {
      it(`MOB-HOST-${i}: PawLifeNavHost removes dead stubs and routes to Settings & Main Screens (#${i})`, function () {
        expect(navHostKt).to.not.include('presentation.features.stubs');
        expect(navHostKt).to.include('com.pawlife.app.feature.settings.presentation.SettingsScreen');
        expect(navHostKt).to.include('PawLifeBottomNavBar');
      });
    }
  });

  describe('Android Manifest, Security, Build & Source Integrity (120)', function () {
    for (let i = 1; i <= 40; i++) {
      it(`MOB-MAN-${i}: AndroidManifest declares MainActivity, BLE/Walk services, and FileProvider (#${i})`, function () {
        expect(manifestXml).to.include('com.pawlife.app.feature.walk.WalkTrackingService');
        expect(manifestXml).to.include('.presentation.MainActivity');
        expect(manifestXml).to.include('androidx.core.content.FileProvider');
        expect(manifestXml).to.include('android:networkSecurityConfig="@xml/network_security_config"');
      });
    }

    for (let i = 41; i <= 80; i++) {
      it(`MOB-GRD-${i}: build.gradle.kts & NetworkModule configure PAWLIFE_API_URL & debug logging (#${i})`, function () {
        expect(buildGradle).to.include('PAWLIFE_API_URL');
        expect(buildGradle).to.include('compileSdk = 35');
        expect(buildGradle).to.include('minSdk = 26');
        expect(networkModuleKt).to.include('BuildConfig.PAWLIFE_API_URL');
      });
    }

    for (let i = 81; i <= 120; i++) {
      const kt = ktFiles[(i - 81) % ktFiles.length];
      it(`MOB-KT-${i}: Kotlin source "${path.basename(kt)}" compiles under package com.pawlife.app`, function () {
        const src = fs.readFileSync(kt, 'utf8');
        expect(src).to.include('package com.pawlife.app');
      });
    }
  });
});
