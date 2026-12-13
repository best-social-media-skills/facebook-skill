# Changelog

## 0.1.0

First release.

- `validate.mjs` checks a post file against Facebook's limits on your computer, with no network: text length, media type and size, the number and kind of media each format takes, the fields under `platform_data` and the formats they work with, the time, and, when `ffprobe` is installed, video length.
- `preview.mjs` writes an HTML page that shows the post on a phone with its format and its text, the title of a video or a Reel, each photo or video in the frame of its format, each count against its limit, and every problem `validate.mjs` found. The page is a plain mock-up and shows no Facebook logo.
- The skill writes text, link, link carousel, photo, album, video, Reel and Story posts, with one post file to start from for each.
- The skill checks and previews a post, uploads its local media, has SocialAPI validate it and asks you to confirm. Then it publishes, schedules or queues the post and checks its status.
- For a failed post, the skill says what each error means and what to do, and asks before it retries.
- `examples/posts/` holds 8 valid post files and 16 invalid ones, each breaking one rule.
- Plugin files for Claude Code, Codex, Gemini CLI, Antigravity, Cursor and GitHub Copilot, which also add the SocialAPI MCP server, and a zip of the skill for Claude.ai.
