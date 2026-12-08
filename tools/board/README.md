# One code for the event lobby and the group board

`board.src` is the one file to edit. It writes both pages:

- `lobby/index.html` (event lobby)
- `attendees/index.html` (group board)

Lines outside a marked block go to both pages. A marked block goes to one:

```
@@lobby
only in the event lobby
@@group
only on the group board
@@end
```

Either half may be left out. To give the lobby something the group board has (or the reverse), move those lines out of the marked block. Ask Jessie first: members will see the change.

## Changing something

1. Edit `board.src`.
2. `node tools/board/build.mjs`
3. Commit `board.src` and both pages together.

## If a page was edited directly

With `board.src` unchanged and committed, run `node tools/board/build.mjs --take`. It remakes `board.src` from the two pages. Then commit all three.

If both `board.src` and a page have new changes, move the page change into `board.src` by hand, then build.

## Check

`node tools/board/build.mjs --check` runs on every push and fails when a page and `board.src` disagree.

Pages under `mockups/` are separate test copies and are not built from this file.
