# Contributing to flisk-saas-starter

## Set up and verify

Install Bun and the Flisk CLI, start Docker, and install Tilt. Run `bun install --frozen-lockfile`. Test the APIs with `bun test --max-concurrency 1` and the frontends with `bun run --filter '*-app' test`. Then run `bun run flisk:project` and `bun run flisk:dry-run`. Run `bun run flisk:up` to check the live landscape. Use `flisk status` to inspect it and `flisk down` to stop it.

## Submit a change

Fork this repository and create a branch from the default branch. Keep each pull request focused on one change. Use a short commit subject such as `docs: clarify the setup steps`, and sign off your commits with `git commit -s`.

Open a pull request against the default branch. Describe the change, link the issue if there is one, and list the checks you ran and their results.

## Community standards

This repository follows the [Flisk code of conduct](CODE_OF_CONDUCT.md). Report conduct concerns privately to [hello@flisk.sh](mailto:hello@flisk.sh).
