# Pacing

How `roblox-gameplay` designs and measures progression speed in a typical player's active play time, never
calendar time.

- **Targets.** Each level band, and each world or area, has a target play time set from the pacing of comparable games in the genre and from the game's own content length. The first area is short enough to hook a new player within a session or two, and each later area grows to span several play sessions.
- **The model.** A pacing model or spec walks the content in the order a player meets it, adds up the time each fight, quest, round or activity takes and the progress it grants, and reports the play time to each key level and to each world or area transition against its target.
- **Its clock.** The model's clock comes from measured play: time a real run of the opening content, record the minutes each fight, conversation and quest step takes, and check the model against that run and against any playtester's report before tuning the curve, since an estimated clock that runs slow hides a curve that runs fast.
- **Its players.** The model's fastest player takes the fights and shortcuts a real player would risk, and every simulated player earns its rewards spread along the content as a player would, never in one jump.
- **Content gaps.** When the curve cannot meet a time target because the content is too short, the model and the report say so, and the same work closes the gap by adding content until the target holds, never by bending the curve until it reads right.
- **Added content.** When content joins a stretch under a fixed curve and fixed time targets, lower the progress paid per minute across that stretch, its existing rewards included, so the target level does not arrive earlier.
- **Too fast is a defect.** A player levelling far faster than the target, such as a level band cleared in a fraction of its target time, is fixed through the curve and the rewards: more progress needed per level, less granted per action, or more content before the next transition. Never fix it with level gates on encounters or with grind walls of repeated filler.
