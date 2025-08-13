# Paribu Cucumber BDD Tests

Playwright + Cucumber (BDD) test suite for Paribu. Includes 5 case studies: 2 UI, 3 API.

## Setup

```bash
npm install
npm run install:browsers
```

## Run

- All tests: `npm test`
- UI Case Study 1: `npm run test:paribu:case1`
- UI Case Study 2: `npm run test:paribu:case2`
- API Login: `npm run test:login:api`
- API Products Case 2: `npm run test:products:api:case2`
- API Products Case 3: `npm run test:products:api:case3`

## Environments

- Test: `npm run test:env:test`
- QA: `npm run test:env:qa`
- Staging: `npm run test:env:staging`
- Production: `npm run test:env:prod`

## Advanced

- Parallel: `npm run test:cucumber:parallel`
- Debug: `npm run test:debug`
- Select browser (UI): `BROWSER=firefox npm run test:paribu:case1`

## Notes

- Only Cucumber BDD is used (no Playwright spec tests).
- Reports: `reports/` (Cucumber) and `playwright-report/`.
