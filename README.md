# Snyk SDLC lab (about 90 minutes)

Goal: build the IDE, SCM, PR checks and CI/CD flow yourself, so you can explain it from experience.
Everything here is intentionally vulnerable. Use a private test repo and never deploy it.

What is in the kit:
- `app.js`: SQL injection, command injection, reflected XSS (Snyk Code findings)
- `package.json` and `package-lock.json`: express 4.17.1 and lodash 4.17.15 (Open Source findings)
- `terraform/main.tf`: public S3 ACL and SSH open to the world (IaC findings)
- `Dockerfile`: old `node:14` base image (Container findings)
- `ci/snyk.yml`: the GitHub Actions workflow, kept out of `.github/workflows` until step 4

Before you start, you need a GitHub account, a Snyk account with Snyk Code enabled, and VS Code with the Snyk extension.
Menu names change, so check the Snyk docs if a label is different from what is written here.

## Setup (10 min)
1. Create a new private GitHub repo and push this folder to `main`.
2. In Snyk, connect the GitHub integration for your Org and import the repo.
3. Turn on PR checks for the repo in the Org's GitHub integration settings (look for "Pull request checks").
4. In Snyk, copy your auth token. In GitHub, add it as a repository secret named `SNYK_TOKEN` (Settings, Secrets and variables, Actions).

Checkpoint: the repo shows as imported Projects in Snyk (Open Source, Code, IaC and the Dockerfile).

## Step 1: IDE scan (10 min)
1. Open the folder in VS Code, sign in to the Snyk extension, and save `app.js`.
2. Note which scan types report: Open Source, Code, IaC. Is there a container result? (No.)
3. Fix one finding and save again.

Say it out loud: the IDE scan runs on save. It is optional and never blocks. The developer decides what to do.

## Step 2: Commit, push, open a PR (15 min)
1. `git checkout -b feature/lab-1`
2. Make a change that adds a new vulnerability, for example `npm install handlebars@4.0.11`, or add another unsafe route to `app.js`.
3. `git add .`, then `git commit -m "lab change"`, then `git push -u origin feature/lab-1`.
4. Open the pull request in GitHub. Wait for the Snyk checks to appear.
5. Open the check details. Which scan types ran? (Open Source, license, Code, Secrets. Not Container or IaC.)

Notes:
- A PR check fails only when the PR adds issues. The baseline issues already on `main` do not fail it, which is why step 2 adds a new one.
- Commit, push and opening the PR are three separate steps. Say each one by name.

## Step 3: Block the merge (10 min)
1. In GitHub, Settings, Branches, add a rule for `main`. Require status checks and select the Snyk checks.
2. Return to your failing PR. Is the merge button blocked?
3. Remove the new vulnerability, push, and watch the check turn green.

Say it out loud: the PR check reports. GitHub branch protection is what blocks.

## Step 4: Add the pipeline (20 min)
1. `mkdir -p .github/workflows` and copy `ci/snyk.yml` to `.github/workflows/snyk.yml`.
2. Commit it on a new branch, push, and open a PR that adds a vulnerability again.
3. Compare the PR check to the GitHub Actions run. Open each job.
4. Add the four Snyk jobs as required checks in branch protection.

Questions to answer:
- What triggers the workflow? (`pull_request` to `main`, or manual.)
- Does the Snyk step run before or after the build? (After the build and dependency install. In the container job, after `docker build`.)
- Which scan types does the pipeline cover that PR checks do not? (Container and IaC.)

## Step 5: Thresholds and the container path (15 min)
1. Change `SEVERITY: high` in the workflow to `critical`, then `medium`. Push and compare the results.
2. In the `container` job, read the output of `snyk container test`.
3. Optional: add `--fail-on=upgradable` to the Open Source job.

Say it out loud: a pipeline fails the job by exit code, and branch protection turns that into a block.

## Step 6: Explain it from memory (10 min)
1. Draw the flow on paper without looking: IDE, commit, push, PR, PR checks or CI/CD, merge, monitoring.
2. Explain it out loud as if Afik asked: "What should I do, PR checks or CI/CD?"
3. Ask the customer questions: Do your developers work in pull requests? Where do you gate today? How do you build your images?

## Troubleshooting
- Snyk Code job fails with a "not enabled" message: turn on Snyk Code in your Org settings.
- Container job fails on `docker build`: confirm the Dockerfile and that Docker is available on the runner (it is on `ubuntu-latest`).
- No Snyk check on the PR: confirm the repo is imported and PR checks are enabled for it.
- Pipeline passes when you expected a failure: check the `SEVERITY` value, and remember the baseline findings exist on both branches.
- Fork PRs do not receive repository secrets, so use branches in the same repo.
