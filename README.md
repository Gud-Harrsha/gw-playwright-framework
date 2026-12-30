# GW Playwright Framework

A scalable Playwright + TypeScript automation framework using Page Object Model (POM) with XPath locators and custom fixtures.

## Project Structure

```
gw-playwright-framework/
├── src/
│   ├── UI_POM_XPATH/          # Page Object classes
│   ├── Custom_Fixtures/       # Custom Playwright fixtures
│   ├── Constants/             # Constants and configuration values
│   ├── utilities/             # Helper functions
│   ├── ServiceClass/          # Service/API related classes
│   └── ...
├── tests/                     # Test files
│   └── UI-Testing/            # UI test suites
├── TestData/                  # Test data files
├── playwright.config.ts       # Playwright configuration
└── package.json
```

## Prerequisites

- Node.js (v18 or higher recommended)
- npm

## Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd gw-playwright-framework

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## Environment Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Update the `.env` file with your credentials and configuration values.

## Running Tests

```bash
# Run all tests
npx playwright test

# Run tests in headed mode
npx playwright test --headed

# Run a specific test file
npx playwright test tests/UI-Testing/submission.spec.ts

# Run tests with UI mode
npx playwright test --ui

# Generate and open HTML report
npx playwright show-report
```

## Framework Features

- **Page Object Model (POM)** with XPath locators
- **Custom Fixtures** for login and reusable setup
- TypeScript support
- Environment variable management using `.env`
- Organized test structure

## Folder Description

| Folder              | Purpose                                      |
|---------------------|----------------------------------------------|
| `src/UI_POM_XPATH`  | Page Object classes                          |
| `src/Custom_Fixtures` | Custom Playwright fixtures                 |
| `tests`             | All test specifications                      |
| `TestData`          | External test data                           |
| `src/utilities`     | Reusable helper methods                      |

## Author

Harrsha Guduru
```

---

### What you need to do now:

1. Create the file `README.md` in the root folder.
2. Paste the above content.
3. Replace `<your-repo-url>` later (after you create the GitHub repo).
4. Feel free to edit any section according to your preference.

Would you like me to also give you an improved version of `.gitignore` or shall we move to the steps for pushing this to your personal GitHub account?