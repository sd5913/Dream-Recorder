# Community API

Use the same origin as the Cloudflare Worker. Public reads require no session. Publishing, likes, and comments use the GitHub session or a signed guest cookie issued with the first successful guest write. The guest cookie expires in one year. Guest posts and comments use an empty public display name. Writes require the browser's same-origin request header. All responses are JSON with caching disabled.

| Method and path | Result |
| --- | --- |
| GET /api/community?cursor=… | Public feed with `posts` and `nextCursor`. |
| GET /api/community/trends | Up to 60 public post IDs and their artwork words from the past seven days. The client counts recognised elements once per dream. |
| GET /api/community/<id> | Public detail as `{ post, engagement }`. The post includes the words used to render the public canvas. |
| GET /api/community/mine?cursor=… | The current author's posts, including each private `sourceId` and the artwork words when the post has no thumbnail. Returns an empty list without an author session. |
| GET /api/community/mine?source=… | The current author's publication for an archive entry as `{ post }`. `post` is null if absent. |
| POST /api/community | Publish the approved snapshot; returns 201 with `{ post }`. An already-published source returns 409. |
| DELETE /api/community/<id> | Withdraw as author; returns `{ withdrawn: true }`. Unknown or other-author IDs return 404. |
| PUT /api/community/<id>/like | Set the current reader’s like. Returns updated `engagement`. |
| DELETE /api/community/<id>/like | Clear the current reader’s like. Returns updated `engagement`. |
| POST /api/community/<id>/comments | Add `{ text, dreamReply }`. Returns the updated count and latest 50 comments. |

The publishing request accepts optional `showText` and `showKeywords`. Turning off `showText` clears the feed excerpt and hides the separate description. `showKeywords` controls the recognised keywords below the artwork and follows `showText` when omitted. The words remain public for drawing on the canvas. Comments may show the GitHub login. Apply the D1 migrations before deploying the Worker.

The feed accepts `q` (up to 100 characters), `mood`, and `order=recent|liked`. Search matches titles, public notes and public descriptions. `activity=liked|commented` filters to the account or guest browser’s interactions. Trend selection uses `ids`, a comma-separated list of up to 60 public post IDs. Keep the same filters when following a cursor. Like counts may change between pages.

Feed items have `id` (UUID), `title`, `excerpt`, `displayName` (empty means anonymous), `mood`, `thumbnail` (empty or a JPEG data URL), and `createdAt` (Unix milliseconds). Results are newest first, twelve at a time, with an opaque cursor or null. Public responses expose neither account IDs nor private archive IDs.

The POST body accepts `sourceId` (128 characters), `title` (100), `text` (10,000), `caption` (optional public note, 1,000), `displayName` (optional, 40), `mood` (one of the six recorder moods), and `thumbnail` (optional JPEG data URL, 64,000). Limits are JavaScript string lengths. Published snapshots are independent of the private archive, so archive deletion or edits do not silently modify the public post. To change a post, withdraw it and publish again.

The browser routes are `#community` for the feed and `#community/<id>` for details.
