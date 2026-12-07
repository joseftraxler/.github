# .github

This repository contains global configuration for my GitHub account.

## Contents

- **profile/** – public GitHub profile (profile/README.md)
- **workflows/** – shared GitHub Actions workflow templates
- **ISSUE_TEMPLATE/** – issue templates
- **PULL_REQUEST_TEMPLATE.md** – pull request template
- **CODEOWNERS** – code ownership and required reviewers
- **default.json** – shared Renovate preset

## Purpose

The goal of this repository is to unify:

- repository standards,
- CI/CD workflows,
- issue and PR structure,
- auditability and consistency across projects.

It serves as a central place for shared GitHub metadata.

## Usage

### PHP versions

The workflow `php-versions.yml` compares the supported PHP versions released on php.net with the `php` constraint
in `composer.json` and with the PHP versions of the CI matrix (`matrix.php` and `matrix.include[].php` of all jobs
in the workflow given by the input `workflow`, `.github/workflows/CI.yml` by default). It opens an issue
"Support PHP x.y" for each version which is not allowed or not tested, unless the same issue is already open.
The versions below the constraint are not reported. The versions in the matrix should be quoted (`'8.4'`), an unquoted
version is read as a number, so `8.10` cannot be told from `8.1`. Concurrent runs (e.g. a scheduled and a manual one)
open the issues one after another, so an issue is not opened twice.

```yaml
name: PHP versions

on:
    schedule:
        -   cron: '0 6 * * 1'
    workflow_dispatch:

permissions:
    contents: read
    issues: write

jobs:
    php-versions:
        uses: joseftraxler/.github/.github/workflows/php-versions.yml@main
```

### Renovate

The preset `default.json` widens the bounded constraints of Laravel (`illuminate/*`, `laravel/*`) by a new major
version in one pull request, e.g. `^12.0 || ^13.0` to `^12.0 || ^13.0 || ^14.0`. It is used in `renovate.json`
of the package:

```json
{
    "extends": ["config:recommended", "github>joseftraxler/.github"]
}
```
