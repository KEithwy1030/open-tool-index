import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./e2e', workers:1, fullyParallel:false, timeout:30000,
  use:{baseURL:'http://127.0.0.1:8765/open-tool-index/', headless:true, launchOptions:{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}, screenshot:'only-on-failure'},
  webServer:{command:'python3 ../scripts/serve_web_preview.py --port 8765',url:'http://127.0.0.1:8765/open-tool-index/',reuseExistingServer:false,timeout:20000}
});
