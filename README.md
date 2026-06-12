# Playwright Multi-Environment Testing Suite

A minimalistic template for running automated Playwright test suites across multiple environments with pre-flight authentication caching, strict locator isolation (using Page Object and Component Object models), and regional persona configuration.

## Project Structure

* **`components/`**: Atomic, reusable component classes (e.g., Calculator, Weather).
* **`pages/`**: Main page object models (e.g., Google Search Page).
* **`tests/`**: Test specs and pre-flight setup workflows.
* **`config/`**: Shared constants.
* **`docs/`**: Detailed product requirement documents (PRD) and feature specs.
* **`learnings/`**: Automated learnings and architecture logs.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run tests:**
   * **All environments:** `npm test`
   * **Targeted environments:**
     * US Environment: `npm run test:us`
     * UK Environment: `npm run test:uk`
     * Spain Environment: `npm run test:spain`
     * Germany Environment: `npm run test:germany`
   * **Clear authentication cache and re-run:** `npm run test:clear`

3. **View reports:**
   ```bash
   npm run report
   ```
