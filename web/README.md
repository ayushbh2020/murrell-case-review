# Paper Trails and Murrell through time

[Play the game](https://ayushbh2020.github.io/paper-trails/) · [Explore the timeline](https://ayushbh2020.github.io/murrell-case-review/)

These are two separate GitHub Pages sites. Each uses its own index page and works without an API server. Progress stays in the player's browser.

## Music

Select **Music** in the episode gallery to hear the theme, or start an episode or Free Roam to play with music. On a direct link, tap the speaker or interact with the scene to start audio. Use the speaker to mute or restore sound. During episodes, **M** also toggles sound. In Free Roam, **M** opens the map. The browser remembers mute across visits.

Five original themes play in the browser. The music softens while you read in Free Roam. At the Venice stage and desert party, the background score fades out so you hear the interactive mix on its own.

## Build and test

Run these commands from the repository root with Node 22 and npm.

```sh
npm ci --prefix web/timeline
npm ci --prefix web/game
npm run build --prefix web/timeline
npm run build --prefix web/game
npm test --prefix web/timeline
npm test --prefix web/game
node web/check.mjs
```

## Update a site

- Timeline builds to `docs/index.html`. The case review repository publishes the `docs` directory on its default branch.
- Game builds to `web/game/dist/index.html`. Copy that file and `web/game/THIRD-PARTY.txt` to the root of the [game publishing repository](https://github.com/ayushbh2020/paper-trails). It publishes from the root of `main`. Keep the empty `.nojekyll` file on both sites.

## Update case summaries and links

The reviewed snapshot in `web/records.json` contains the game and timeline summaries, along with references to existing public records. Both views cover 71 cases. Both include the two West Los Angeles cases filed by R.W. Selby & Company against Murrell. Only the Long Beach entry (12Z00872) lacks a confirmed role. The Florida and Isenberg cases have summaries only. Some records are name matches, and the illustrated scenes are interpretations.

To refresh the snapshot, supply both local HTML exports and a full commit ID already published in this repository.

```sh
node web/prepare.mjs /path/to/game/index.html /path/to/timeline/index.html PUBLIC_COMMIT_ID
git diff -- web/records.json
```

Review the text and case numbers before publishing. The preparation script filters file references against the specified commit. It does not copy attachments. The sites are public and request that search engines skip indexing. Never put private exports, checkout links, or local case folders in the publishing directories.
