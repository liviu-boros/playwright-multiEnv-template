import { defineConfig, devices } from "@playwright/test";
import * as path from "path";
import * as fs from "fs";
import { AUTH_TTL_MS } from "./config/constants";

const authDir = path.join(__dirname, ".auth");

// ── Cache Eviction Signal Interceptor ────────────────────────────
// Purge .auth/ when explicitly requested via env-var or VS Code action.
// Only run in the main coordinator process to avoid deleting newly saved states.
const shouldClearAuth =
  (process.env.CLEAR_AUTH === "true" || process.argv.includes("--clear")) &&
  !process.env.TEST_WORKER_INDEX;

if (shouldClearAuth) {
  if (fs.existsSync(authDir)) {
    fs.rmSync(authDir, { recursive: true, force: true });
    console.log("[Config] 🗑️  Cleared .auth/ directory (eviction signal received).");
  }
}

// Ensure .auth directory exists (recreated after potential eviction)
if (!fs.existsSync(authDir)) {
  fs.mkdirSync(authDir, { recursive: true });
}

/**
 * Returns true if the storage state file exists AND was modified
 * less than AUTH_TTL_MS milliseconds ago.
 */
function isAuthCacheFresh(filePath: string): boolean {
  if (!fs.existsSync(filePath)) return false;
  const stats = fs.statSync(filePath);
  const ageMs = Date.now() - stats.mtimeMs;
  return ageMs < AUTH_TTL_MS;
}

// Environment Types definition for Type Safety
interface Environment {
  name: string;
  baseUrl: string;
  locale: string;
  timezone: string;
  geolocation: { latitude: number; longitude: number };
}

type EnvironmentConfig = Record<string, Environment>;

// Load environments with type validation
const environments: EnvironmentConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, "environments.json"), "utf8")
);

const envKeys = Object.keys(environments);

// Helper to generate setup project configurations dynamically
const setupProjects = envKeys.map((key) => ({
  name: `setup_${key.replace("_env", "")}`,
  testMatch: /.*\.setup\.ts/,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: environments[key].baseUrl,
    locale: environments[key].locale,
    timezoneId: environments[key].timezone,
    geolocation: environments[key].geolocation,
    permissions: ["geolocation"] as string[],
  },
}));

// Helper to generate functional project configurations dynamically
const functionalProjects = envKeys.map((key) => {
  const storageStatePath = path.join(authDir, `state_${key}.json`);
  const hasStorageState = isAuthCacheFresh(storageStatePath);
  return {
    name: key,
    testIgnore: /.*\.setup\.ts/,
    dependencies: hasStorageState ? [] : [`setup_${key.replace("_env", "")}`],
    use: {
      ...devices["Desktop Chrome"],
      baseURL: environments[key].baseUrl,
      locale: environments[key].locale,
      timezoneId: environments[key].timezone,
      geolocation: environments[key].geolocation,
      permissions: ["geolocation"] as string[],
      storageState: storageStatePath,
    },
  };
});

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false, // Run projects sequentially to avoid IP blocking and network congestion
  forbidOnly: !!process.env.CI,
  retries: 2,
  workers: 1, // Run sequentially for stability across regions
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 60000,
  use: {
    baseURL: "https://www.ikea.com",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    viewport: { width: 1280, height: 720 },
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },
  projects: [...setupProjects, ...functionalProjects],
});

