# Profile art studio

These scripts draw every image on my profile. No packages to install: Node 18 or newer is enough.

## Change something

1. Edit [`content.mjs`](content.mjs). It holds the board, the projects, the stack map, the contact links and the jokes.
2. Commit and push to `main`.
3. The **Refresh profile art** workflow redraws the images and updates the README within a minute or two.

To see the result before pushing, run this and open the files in `assets/`:

```sh
node studio/build.mjs
```

## Common edits

| I want to | Edit in `content.mjs` |
| :--- | :--- |
| Update what I'm learning | `board`: destinations up to 26 characters, statuses up to 12 |
| Swap or add a project | `projects`: keep an even number so the cards sit in pairs |
| Add a skill to the map | `lines`: add a stop with its x and y position on the 1280 by 772 canvas |
| Join two skills with a white link | `links` |
| Add a joke | `jokes` |

## How it fits together

| File | What it does |
| :--- | :--- |
| `build.mjs` | Draws all images and fills in the README between its markers |
| `fetch.mjs` | Reads contributions, streaks and languages from the GitHub API |
| `lib.mjs` | Text outlines, metro tracks and train timing |
| `art/` | One file per graphic |
| `data/activity.json` | The last numbers read, used again if GitHub can't be reached |

Animations stop for visitors who turn on "reduce motion" in their system settings.

Lettering: Overpass and Press Start 2P, both under the SIL Open Font License. See `FONT-LICENSES.txt`.
