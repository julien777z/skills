# Passive Mode

## Experience page

Read each game's page, description and thumbnails and note the advertised core loop. Record `genre`
and subgenre from the games API, and up to five competitors from the charts the study read (same
subgenre, then same genre, most-played first), each with what it shares. Keep marketing claims,
observed gameplay and interpretation apart. Thumbnails and promo art show advertised style only,
never in-game UI, controls, tutorial flow or font sizes, which stay unknown without footage or play.

## Gameplay videos

Study videos for every game.

- Start with the game's own preview: the games API media list names each `GamePreviewVideo` by
  `videoId`, and `https://assetdelivery.roblox.com/v1/asset/?id=<videoId>` serves it as WebM.
  Record it as the creator's edited trailer.
- Search YouTube with `yt-dlp` sorted by views
  (`https://www.youtube.com/results?search_query=<game>+roblox&sp=CAM%253D`), then again with
  `first time playing` and `beginner guide`.
- Read each candidate's upload date, channel, subscribers and views. Pick up to three of this
  game's ordinary play — never animation, skits, exploit showcases or another game: a new player's
  first join, an experienced player's guide, a longer ordinary session. Prefer high views,
  established channels and the last six months.
- Download only the stretches studied, at 480p, at most ten minutes each, with auto-captions.
  Extract frames every ten seconds and at scene changes with `ffmpeg`, confirm each frame shows this
  game, and delete the video once frames and captions are kept. Install `yt-dlp` and `ffmpeg`
  through the host package manager when missing.
- Pace requests. On a rate limit retry after one, three and five minutes, then stop, name the
  missing picks and return those games `partial`.
- Infer behavior from frames and captions (first actions, routes, skips, how often rewards and
  prompts appear), marked as inference. Record each video's URL, upload date, channel, subscribers,
  views and timestamps relied on. Footage is edited, may be an older version and usually shows a
  returning player; watching is not playtesting.

## Notes per game

- First understandable action, the action-reward loop, visible goals.
- Success feedback (sound, particles, motion, reward UI, collection effects, cadence); timings only
  when measured from the video's timestamps.
- Progression, mastery, variety, discovery, personalization, social play and companions where
  evidenced.
- Friction or unclear onboarding, and ideas that would fit another genre.
- Evidence URLs and uncertainty, unavailable media included. A description can't establish control
  feel, retention or why a game is popular.
