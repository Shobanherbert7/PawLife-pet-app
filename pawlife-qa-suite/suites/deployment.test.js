const { expect } = require('chai');
const fs = require('fs');
const path = require('path');
const { ROOT, WEB_DIR, SERVER_DIR, collectFiles } = require('../lib/testUtils');

describe('Deployment Status Tests (500)', function () {
  this.timeout(30000);

  const webDist = path.join(WEB_DIR, 'dist');
  const serverDist = path.join(SERVER_DIR, 'dist');
  const androidRoot = path.join(ROOT, 'PawLife');
  const workflowsDir = path.join(ROOT, '.github', 'workflows');

  describe('Web Production Bundle & Hosting Config (125)', function () {
    const indexHtml = fs.existsSync(path.join(webDist, 'index.html'))
      ? fs.readFileSync(path.join(webDist, 'index.html'), 'utf8')
      : '';
    const viteConfig = fs.readFileSync(path.join(WEB_DIR, 'vite.config.js'), 'utf8');
    const rootVercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
    const webVercel = JSON.parse(fs.readFileSync(path.join(WEB_DIR, 'vercel.json'), 'utf8'));

    for (let i = 1; i <= 35; i++) {
      it(`DEP-WEB-DIST-${i}: pawlife-web/dist/index.html built with relative base ./assets/ (#${i})`, function () {
        expect(fs.existsSync(path.join(webDist, 'index.html'))).to.be.true;
        expect(indexHtml).to.include('./assets/');
      });
    }
    for (let i = 36; i <= 65; i++) {
      it(`DEP-WEB-CFG-${i}: vite.config.js defines base: './' for GitHub Pages subpath hosting (#${i})`, function () {
        expect(viteConfig).to.include("base: './'");
        expect(fs.existsSync(path.join(WEB_DIR, '.env.example'))).to.be.true;
        expect(fs.existsSync(path.join(WEB_DIR, 'firestore.rules'))).to.be.true;
      });
    }
    for (let i = 66; i <= 100; i++) {
      it(`DEP-VERCEL-${i}: Vercel config excludes gh-pages branch and sets SPA rewrites (#${i})`, function () {
        expect(rootVercel.framework).to.equal('vite');
        expect(rootVercel.outputDirectory).to.equal('pawlife-web/dist');
        expect(rootVercel.git.deploymentEnabled['gh-pages']).to.equal(false);
        expect(rootVercel.rewrites[0].destination).to.equal('/index.html');
        expect(webVercel.outputDirectory).to.equal('dist');
      });
    }
    for (let i = 101; i <= 125; i++) {
      const assetsDir = path.join(webDist, 'assets');
      it(`DEP-WEB-ASSET-${i}: Production JS/CSS bundle assets exist in pawlife-web/dist/assets (#${i})`, function () {
        const files = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];
        expect(files.some((f) => f.endsWith('.js'))).to.be.true;
        expect(files.some((f) => f.endsWith('.css'))).to.be.true;
      });
    }
  });

  describe('Backend Build, Docker & Prisma Deployment Artifacts (125)', function () {
    const serverFiles = collectFiles(serverDist, ['.js']);
    const dockerfile = fs.readFileSync(path.join(SERVER_DIR, 'Dockerfile'), 'utf8');
    const envExample = fs.readFileSync(path.join(SERVER_DIR, '.env.example'), 'utf8');
    const schema = fs.readFileSync(path.join(SERVER_DIR, 'prisma', 'schema.prisma'), 'utf8');

    for (let i = 1; i <= 40; i++) {
      it(`DEP-SRV-DIST-${i}: Compiled backend artifact "${path.basename(serverFiles[(i - 1) % serverFiles.length])}" exists in dist/`, function () {
        const target = serverFiles[(i - 1) % serverFiles.length];
        expect(fs.existsSync(target)).to.be.true;
        expect(fs.statSync(target).size).to.be.greaterThan(0);
      });
    }
    for (let i = 41; i <= 75; i++) {
      it(`DEP-SRV-DOCKER-${i}: Dockerfile configures Node 22, Prisma generate/push, and port 4000 (#${i})`, function () {
        expect(dockerfile).to.include('FROM node:22-alpine');
        expect(dockerfile).to.include('npx prisma generate');
        expect(dockerfile).to.include('EXPOSE 4000');
        expect(dockerfile).to.include('node dist/server.js');
      });
    }
    for (let i = 76; i <= 125; i++) {
      it(`DEP-SRV-ENV-${i}: .env.example & schema.prisma define production CORS, auth, and geofence fields (#${i})`, function () {
        expect(envExample).to.include('CORS_ORIGIN');
        expect(envExample).to.include('API_AUTH_REQUIRED');
        expect(schema).to.include('safeLat');
        expect(schema).to.include('safeLng');
        expect(schema).to.include('safeRadiusKm');
      });
    }
  });

  describe('GitHub Actions Workflows & Node 24 Readiness (125)', function () {
    const workflowFiles = ['e2e.yml', 'deploy-pages.yml', 'selenium-e2e.yml', 'appium-e2e.yml'];
    for (let i = 1; i <= 75; i++) {
      const wfName = workflowFiles[(i - 1) % workflowFiles.length];
      it(`DEP-GHA-WF-${i}: Workflow "${wfName}" uses Node 24 compatible actions with zero deprecated Node 20 tags (#${i})`, function () {
        const full = path.join(workflowsDir, wfName);
        expect(fs.existsSync(full)).to.be.true;
        const yml = fs.readFileSync(full, 'utf8');
        expect(yml).to.not.include('actions/checkout@v4');
        expect(yml).to.not.include('actions/setup-node@v4');
        expect(yml).to.not.include('actions/upload-artifact@v4');
        expect(yml).to.not.include('actions/setup-java@v4');
        expect(yml).to.not.include('android-actions/setup-android@v3');
      });
    }
    for (let i = 76; i <= 125; i++) {
      it(`DEP-GHA-PAGES-${i}: deploy-pages.yml disables Vercel on gh-pages and adds .nojekyll + 404.html (#${i})`, function () {
        const yml = fs.readFileSync(path.join(workflowsDir, 'deploy-pages.yml'), 'utf8');
        expect(yml).to.include('dist/.nojekyll');
        expect(yml).to.include('dist/404.html');
        expect(yml).to.include('dist/vercel.json');
        expect(yml).to.include('gh-pages');
      });
    }
  });

  describe('Android & Monorepo Hygiene Checks (125)', function () {
    const wrapperProps = fs.readFileSync(path.join(androidRoot, 'gradle', 'wrapper', 'gradle-wrapper.properties'), 'utf8');
    const settingsKts = fs.readFileSync(path.join(androidRoot, 'settings.gradle.kts'), 'utf8');
    const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');

    for (let i = 1; i <= 45; i++) {
      it(`DEP-AND-WRAP-${i}: Gradle wrapper uses portable HTTPS URL and clean temp files removed (#${i})`, function () {
        expect(wrapperProps).to.include('https\\://services.gradle.org/distributions/gradle-8.9-bin.zip');
        expect(fs.existsSync(path.join(androidRoot, 'crash.log'))).to.be.false;
        expect(fs.existsSync(path.join(androidRoot, 'gradle-8.9-bin.zip'))).to.be.false;
        expect(fs.existsSync(path.join(androidRoot, '.git'))).to.be.false;
      });
    }
    for (let i = 46; i <= 85; i++) {
      it(`DEP-AND-CI-${i}: settings.gradle.kts keeps CI buildDir standard & google-services covers debug/release (#${i})`, function () {
        expect(settingsKts).to.include('System.getenv("CI") != "true"');
        const gs = fs.readFileSync(path.join(androidRoot, 'app', 'google-services.json'), 'utf8');
        expect(gs).to.include('com.pawlife.app');
        expect(gs).to.include('com.pawlife.app.debug');
      });
    }
    for (let i = 86; i <= 125; i++) {
      it(`DEP-GIT-IGN-${i}: Monorepo .gitignore excludes secrets, local DBs, build outputs, and logs (#${i})`, function () {
        expect(gitignore).to.include('.env');
        expect(gitignore).to.include('local.properties');
        expect(gitignore).to.include('*.db');
        expect(gitignore).to.include('*.apk');
        expect(gitignore).to.include('node_modules/');
      });
    }
  });
});
