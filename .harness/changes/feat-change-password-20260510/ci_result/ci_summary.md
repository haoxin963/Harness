# CI Summary

## Command

```bash
pnpm run ci
```

## Result

- Exit code: 0
- Typecheck: passed
- Lint: passed with `--max-warnings=0`
- Format check: passed
- Vitest: 9 files passed, 26 tests passed, 0 failed
- Build: passed

## Build Output

- `dist/index.html`: 0.41 kB, gzip 0.28 kB
- `dist/assets/index-DSoGXPoQ.css`: 1.87 kB, gzip 0.74 kB
- `dist/assets/index-Crg3Y32l.js`: 274.16 kB, gzip 82.57 kB

## Gate

PASSED: exit code 0, `numTotalTests > 0`, `numFailedTests == 0`.
