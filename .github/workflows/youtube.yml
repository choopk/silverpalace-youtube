name: YouTube to Discord

on:
  schedule:
    - cron: "17,47 * * * *" # twice an hour
  workflow_dispatch: # adds a "Run workflow" button

permissions:
  contents: write # only to save the list of videos already sent

concurrency:
  group: youtube-to-discord

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4

      - name: Check for new videos
        run: node check.mjs
        env:
          DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}

      - name: Remember what was sent
        if: always()
        run: |
          if [ -f seen.json ]; then
            git config user.name "github-actions[bot]"
            git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
            git add seen.json
            git diff --cached --quiet || (git commit -m "Update sent videos" && git push)
          fi
