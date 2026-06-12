import { test as setup } from "@playwright/test";
import * as path from "path";
import * as fs from "fs";
import { AUTH_TTL_MS } from "@config/constants";

setup("Cookie Consent Setup", async ({ page }) => {
  const projectName = setup.info().project.name;
  const envName = projectName.replace("setup_", "") + "_env";
  const storageStatePath = path.join(__dirname, `../.auth/state_${envName}.json`);

  // Self-healing TTL check: skip only if cache exists AND is fresh
  if (fs.existsSync(storageStatePath)) {
    const stats = fs.statSync(storageStatePath);
    const ageMs = Date.now() - stats.mtimeMs;
    const ageMinutes = Math.round(ageMs / 60000);

    if (ageMs < AUTH_TTL_MS) {
      console.log(
        `[Setup] ✅ Cache for ${envName} is ${ageMinutes}m old (TTL: 120m). Skipping setup.`
      );
      setup.skip();
      return;
    }
    console.log(
      `[Setup] ♻️ Cache for ${envName} is ${ageMinutes}m old (TTL: 120m). Re-authenticating.`
    );
  }

  console.log(`Starting cookie consent setup for ${projectName}`);

  // Navigate to base URL
  await page.goto("", { waitUntil: "commit" });

  // Wait for either the OneTrust banner button or similar common cookie buttons
  const selectors = [
    "#onetrust-accept-btn-handler", // Standard OneTrust Accept All
    "#coo-accept-all",             // IKEA specific consent
    "button:has-text('Accept all')", 
    "button:has-text('Aceptar todo')",
    "button:has-text('Aceptar todas')",
    "button:has-text('Alle akzeptieren')",
  ];

  // Wait up to 10 seconds for any of the consent buttons to be visible
  const consentLocator = page.locator(selectors.join(", "));
  try {
    await consentLocator.first().waitFor({ state: "visible", timeout: 10000 });
    await consentLocator.first().click();
    console.log(`Successfully clicked cookie consent button`);
  } catch (err) {
    console.log(`No active cookie consent button detected for ${projectName}.`);
  }

  // Wait for page to settle slightly and save storage state
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  
  await page.context().storageState({ path: storageStatePath });
  console.log(`Saved storage state for ${envName} to ${storageStatePath}`);
});
