# Facebook skill

An Agent Skill that helps your AI agent write posts for a Facebook Page, check each one against Facebook's limits on your computer, show you a preview, and publish, schedule or queue it through SocialAPI once you say yes.

It covers text, link, photo, album, video, Reel and Story posts, and carousels of link cards. It posts to Facebook Pages only, because SocialAPI does not connect personal profiles. It does not answer comments or Messenger messages, and it does not read statistics.

## What it does

| Capability | A request you might type |
| --- | --- |
| Write a post for the format you choose, with the news first | "Write a Facebook post about our new opening hours, from Monday 6am." |
| Check a post against Facebook's limits and the fields each format takes, offline on your computer | "Check post.json for Facebook before I send it." |
| Preview the post on a phone, with its format, the title of a video or a Reel, its frame and its length against the limit | "Show me how this Facebook post will look." |
| Explain why a post is refused and offer a version that fits | "Why won't Facebook take these 14 photos?" |
| Publish now, after you confirm | "Post this video as a Reel on our Page now." |
| Schedule a post for a time in your timezone | "Schedule this link for Friday at 6pm Paris time." |
| Add a post to your Queue, so it takes the next free Slot | "Add this album to our Facebook Queue." |
| Add a first comment, on every format but the Story | "Put the booking number in the first comment." |
| Save a draft | "Save this post as a draft, I'll finish it later." |
| Check whether a post went out, and what to do when it failed | "Did yesterday's Facebook post publish?" |

The first four work without a SocialAPI account. The others need one: see [What needs a SocialAPI account](#what-needs-a-socialapi-account).

## Requirements

- An AI agent that reads Agent Skills (`SKILL.md` files). The agents with install steps below all do.
- Node.js 22 or later, to run the two local scripts. Check with `node --version`.
- Optional: `ffprobe` from FFmpeg on your `PATH`. With it, the check also reads a local video's length. Without it, the check skips the length and says so.
- Optional: a SocialAPI account, to upload media, publish, schedule or queue. The Free plan is enough to start.

## Install

The skill lives in this repository, `best-social-media-skills/facebook-skill`. Each release on the [releases page](https://github.com/best-social-media-skills/facebook-skill/releases) also has a zip, `facebook-skill-<version>.zip`, that holds the skill folder.

The Claude Code, Codex, Gemini CLI, Antigravity, Cursor and Copilot CLI plugins also add the SocialAPI MCP server, `https://api.social-api.ai/mcp`. The `skills` CLI, the zip and a manual copy add the skill only: follow [Connect SocialAPI](#connect-socialapi) to give it a way to publish.

### Any agent, with the `skills` CLI

```sh
npx skills add best-social-media-skills/facebook-skill
```

It asks which agents to install for. Pass `-a claude-code`, `-a codex`, `-a cursor` (and so on) to choose them yourself, and `-g` to install for your user instead of the current project. `npx skills add best-social-media-skills/facebook-skill --list` shows what it would install.

### Claude Code

In a Claude Code session:

```text
/plugin marketplace add best-social-media-skills/facebook-skill
/plugin install facebook-skill@facebook-skill
```

From a terminal, the same two steps:

```sh
claude plugin marketplace add best-social-media-skills/facebook-skill
claude plugin install facebook-skill@facebook-skill
```

### Codex

```sh
codex plugin marketplace add best-social-media-skills/facebook-skill
```

Then start `codex`, type `/plugins`, pick `facebook-skill` and install it.

### Gemini CLI

```sh
gemini extensions install https://github.com/best-social-media-skills/facebook-skill
```

### Antigravity

```sh
agy plugin install https://github.com/best-social-media-skills/facebook-skill
```

### Cursor

```sh
git clone https://github.com/best-social-media-skills/facebook-skill ~/.cursor/plugins/local/facebook-skill
```

Then run **Developer: Reload Window** from the Command Palette. To install the skill alone, use `npx skills add best-social-media-skills/facebook-skill -a cursor`.

### GitHub Copilot

Copilot CLI:

```sh
copilot plugin install best-social-media-skills/facebook-skill
```

With the GitHub CLI, for Copilot or another agent:

```sh
gh skill install best-social-media-skills/facebook-skill facebook-skill
```

VS Code finds the skill in any of the folders listed under [Copy it by hand](#copy-it-by-hand).

### Claude.ai

1. Turn on code execution: **Settings**, then **Capabilities**. On a Team or Enterprise plan an owner may need to allow skills first.
2. Download `facebook-skill-<version>.zip` from the [releases page](https://github.com/best-social-media-skills/facebook-skill/releases). Do not unzip it.
3. Open **Plugins** ([claude.ai/plugins](https://claude.ai/plugins)), choose **Add**, then **Upload plugin**, and pick the zip. If your account shows **Customize**, then **Skills** instead, choose **+**, then **Upload a skill**.

Claude.ai runs the scripts in its own sandbox. It cannot reach files on your computer, so attach the photos and videos to the conversation.

### Copy it by hand

Copy the folder `skills/facebook-skill` into a skills folder your agent reads:

| Folder | Read by |
| --- | --- |
| `.agents/skills/` in a project | Codex, Gemini CLI, Antigravity, Cursor, GitHub Copilot, VS Code |
| `.claude/skills/` in a project | Claude Code, Cursor, GitHub Copilot, VS Code |
| `~/.agents/skills/` for your user | Codex, Gemini CLI, Cursor, GitHub Copilot, VS Code |
| `~/.claude/skills/` for your user | Claude Code, Cursor, VS Code |

```sh
git clone https://github.com/best-social-media-skills/facebook-skill
mkdir -p .agents/skills
cp -r facebook-skill/skills/facebook-skill .agents/skills/
```

On Windows PowerShell, the last two lines are:

```powershell
New-Item -ItemType Directory -Force .agents\skills
Copy-Item -Recurse facebook-skill\skills\facebook-skill .agents\skills\
```

## Quick start

This first post goes from a draft to published. It needs a SocialAPI account with your Facebook Page connected ([Connect SocialAPI](#connect-socialapi)). Steps 1 to 3 work without one.

1. Put the photo in your project folder and type:

   > Write a Facebook post: our rye loaf is back on Saturday. Use photos/rye.jpg.

   The agent writes a post file, such as `rye-post.json`, with the text and the photo. It asks what it still needs: which Page, when you have several, and whether the post goes out now, at a set time, through your Queue, or stays a draft.

2. The agent runs the local check and tells you the result. An eleventh photo, a video among photos, or a button without its link is reported with the rule it breaks. The agent fixes the post with you and checks again.

3. The agent writes `rye-post.preview.html` beside the post file and gives you its path. Open it in a browser: you see the text and the photo on a phone, the photo in a 4:5 frame, and the length of the text next to its limit. It is a plain mock-up, so the fonts and spacing on Facebook will differ.

4. When the preview looks right, type:

   > Looks good. Post it now.

   The agent uploads the photo to SocialAPI, puts the returned media id in the post file, checks it again, and runs SocialAPI's own validation. Nothing is published yet.

5. The agent shows you the exact text, the photo, the Page and "now", and asks one question: publish this, yes or no. Type:

   > Yes.

   Any change after this point, even one word of the text, brings the same question back.

6. The agent publishes the post, then reads its status until it is `published` or `failed`. You get the status and the link to the post on Facebook. A Reel or a video Story can take about 10 minutes.

To schedule instead, ask "Schedule it for Friday at 6pm Paris time": at step 5 you see the time in your timezone and in UTC. To use your Queue, ask "Add it to our Queue": you see when the next free Slot is.

## What needs a SocialAPI account

| Without an account | With a SocialAPI account |
| --- | --- |
| Writing and editing the text | Uploading local photos and videos |
| Checking the post on your computer (`validate.mjs`) | SocialAPI's own validation of the post |
| The phone preview (`preview.mjs`) | Publishing now, scheduling, or adding to a Queue |
| Advice on Facebook formats and limits | Checking whether a post went out, with its link |

On the Free plan, as the [plans page](https://docs.social-api.ai/guides/plans) gives it:

| Allowance | Free plan |
| --- | --- |
| Brands | 2 |
| Posts per billing period (on the Free plan, a month that starts on the day your SocialAPI account was created) | 10 |
| Interactions (replies and DMs) per billing period | 50 |
| Media storage | 100 MB |

Publishing, scheduling or queueing a post uses one post credit, whatever the number of accounts it goes to. A draft and SocialAPI's validation use none. Paid plans have no post limit. Check current prices and allowances on the [plans page](https://docs.social-api.ai/guides/plans).

## Connect SocialAPI

1. Sign up at [app.social-api.ai](https://app.social-api.ai). The Free plan needs no payment.
2. Connect your Facebook Page in the dashboard. Or, once step 3 is done, ask your agent to "connect my Facebook Page to SocialAPI": it gives you a link, you sign in to Facebook, approve, and choose the Pages when SocialAPI asks. One connection can hold several Pages, and posts go to the default one unless you name another.
3. Give your agent a way to reach SocialAPI, in one of two ways:
   - The MCP server. The plugins above add it for you. Otherwise add `https://api.social-api.ai/mcp` (Streamable HTTP) to your agent. In Claude Code:

     ```sh
     claude mcp add socialapi --transport http https://api.social-api.ai/mcp
     ```

     The first time a tool runs, your agent opens a SocialAPI sign-in page. You need no API key. Steps for each agent are in the [MCP server docs](https://docs.social-api.ai/integrations/overview).
   - `socialapi-cli`, when your agent has a shell and Node.js. Sign in once:

     ```sh
     npx -y socialapi-cli login
     ```

     Or create an API key in the dashboard (**API Keys**, then **Create API Key**) and set it as `SOCIALAPI_API_KEY` in your environment:

     ```sh
     export SOCIALAPI_API_KEY="your key"
     ```

     On Windows PowerShell: `setx SOCIALAPI_API_KEY "your key"`, then open a new terminal. The dashboard shows a key once. It starts with `sapi_key_`.

The agent uses the MCP server when it has it, and `socialapi-cli` otherwise. With neither, it gives you these steps and stops before anything leaves your computer.

## Limits

The skill checks a post against these limits before anything is sent. They are SocialAPI's limits for Facebook, plus the frame of each format in the preview and the formats each field works with. Limits change, so when this table and SocialAPI's validation disagree, SocialAPI's validation decides.

In the table, a carousel is an album of photos. SocialAPI and Facebook check a few more things when you send the post: a Reel is vertical (9:16) and lasts 3 to 90 seconds, a link carousel has at least 2 cards, a Story's photo or video was not in an earlier post, and one Page takes at most 25 posts an hour and 100 in 24 hours.

<!-- limits:start -->

| Limit | Value |
| --- | --- |
| Longest text | 63,206 |
| Text length counted in | characters |
| Most hashtags | No limit |
| Most mentions | No limit |
| Image types | `image/jpeg`, `image/png`, `image/gif`, `image/webp` |
| Largest image | 10 MiB (10,485,760 bytes) |
| Video types | `video/mp4`, `video/quicktime`, `video/x-msvideo`, `video/x-ms-wmv` |
| Largest video | 4,096 MiB (4,294,967,296 bytes) |
| Longest video | 14,400 seconds |
| Carousels | Yes |
| Fewest carousel items | 2 |
| Most carousel items | 10 |
| Videos in a carousel | No |
| Carousel takes images only | Yes |
| Carousel takes photos only | No |
| Scheduled posts | Yes |
| Scheduling mode | `server_side` |
| Other media beside a `platform_attachment_id` | No |
| Media already on the platform (platform_attachment_id) | No |
| Crop aspect ratio | 0.8 |
| Format `reel` | When `platform_data.content_type` is `reel`. Media: exactly 1 video. Crop aspect ratio 0.5625 |
| Format `story` | When `platform_data.content_type` is `stories`. Media: exactly 1 media item. Crop aspect ratio 0.5625 |
| Format `link_carousel` | When `platform_data.child_attachments` is set. Media: no media |
| Format `album` | When the post has at least 2 media items. Crop aspect ratio 1 |
| Format `photo` | When the post has at least 1 image |
| Format `video` | When the post has at least 1 video |
| Format `link` | When `platform_data.link` is set and the post has no media |
| Format `text` | When the post has no media |
| Field `text` | When the format is `story`: ignored |
| Field `first_comment` | When the format is `story`: ignored |
| Field `platform_data.content_type` | Type string, one of `reel`, `stories` |
| Field `platform_data.link` | Type string. When the format is `reel` or `story` or `link_carousel` or `photo` or `video`: ignored |
| Field `platform_data.cta_type` | Type string, only when `platform_data.cta_link` is set. When the format is `reel` or `story` or `photo` or `video`: ignored |
| Field `platform_data.cta_link` | Type string, only when `platform_data.cta_type` is set. When the format is `reel` or `story` or `photo` or `video`: ignored |
| Field `platform_data.child_attachments` | Type array, at most 10 items. When the format is `reel` or `story` or `album` or `photo` or `video` or `link` or `text`: ignored |
| Field `platform_data.multi_share_optimized` | Type boolean. When the format is `reel` or `story` or `album` or `photo` or `video` or `link` or `text`: ignored |
| Field `platform_data.multi_share_end_card` | Type boolean. When the format is `reel` or `story` or `album` or `photo` or `video` or `link` or `text`: ignored |
| Field `platform_data.title` | Type string. When the format is `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.cover_url` | Type string. When the format is `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.content_category` | Type string, one of `BEAUTY_FASHION`, `BUSINESS`, `CARS_TRUCKS`, `COMEDY`, `CUTE_ANIMALS`, `ENTERTAINMENT`, `FAMILY`, `FOOD_HEALTH`, `HOME`, `LIFESTYLE`, `MUSIC`, `NEWS`, `POLITICS`, `SCIENCE`, `SPORTS`, `TECHNOLOGY`, `VIDEO_GAMING`, `OTHER`. When the format is `reel` or `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.content_tags` | Type array. When the format is `reel` or `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.embeddable` | Type boolean. When the format is `reel` or `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.secret` | Type boolean. When the format is `reel` or `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.social_actions` | Type boolean. When the format is `reel` or `story` or `link_carousel` or `album` or `photo` or `link` or `text`: ignored |
| Field `platform_data.alt_text` | Type string. When the format is `reel` or `story` or `link_carousel` or `album` or `video` or `link` or `text`: ignored |
| Field `platform_data.no_story` | Type boolean. When the format is `reel` or `story` or `link_carousel` or `album` or `link` or `text`: ignored |
| Field `platform_data.share_to_feed` | Type boolean. When the format is `story` or `link_carousel` or `album` or `photo` or `video` or `link` or `text`: ignored |
| Field `platform_data.is_ai_generated` | Type boolean. When the format is `link_carousel` or `album` or `photo` or `video` or `link` or `text`, or the format is `story` and the post has at least 1 image: ignored |
| Field `platform_data.min_age` | Type integer. When the format is `reel` or `story`: ignored |
| Field `platform_data.max_age` | Type integer. When the format is `reel` or `story`: ignored |
| Field `platform_data.countries` | Type array. When the format is `reel` or `story`: ignored |
| Field `platform_data.place` | Type string. When the format is `story`: ignored |

From SocialAPI's `GET /v1/posts/validate`, read on 2026-12-13.

<!-- limits:end -->

## Commands

The agent runs these for you. You can run them yourself from the repository folder; replace `skills/facebook-skill` with the folder you installed. Both work offline and from any working directory.

### `validate.mjs`

```sh
node skills/facebook-skill/scripts/validate.mjs <post.json> [--constraints <file>]
```

Checks a post file against `references/constraints.json`, or against the file given with `--constraints`. Try it on an example:

```sh
node skills/facebook-skill/scripts/validate.mjs examples/posts/invalid/text_too_long.json
```

It prints one JSON document:

```json
{
  "ok": false,
  "platform": "facebook",
  "issues": [
    {
      "code": "text_too_long",
      "severity": "error",
      "field": "text",
      "message": "Text is 63799 characters, over the limit of 63206.",
      "limit": 63206,
      "actual": 63799
    }
  ]
}
```

The check covers the text, the media, the time, `title`, `visibility`, `first_comment` and `platform_data`. Facebook's own fields may sit on the post under `platform_data.facebook`, or flat in a target's `platform_data`, whose value wins.

Each issue has a `code`, a `severity` (`error` or `warning`), the `field` it concerns, a `message`, and `limit` and `actual` when a number applies. Warnings never block a post.

| Exit code | Meaning |
| --- | --- |
| 0 | No error. There may be warnings. |
| 1 | At least one error. |
| 2 | Wrong usage, or a file that cannot be read or is not JSON. The message is on stderr. |

### `preview.mjs`

```sh
node skills/facebook-skill/scripts/preview.mjs <post.json> [--out <file.html>] [--constraints <file>]
```

Writes one self-contained HTML file: the post on a phone with its format and its text, the title of a video or a Reel, each photo or video in the frame of its format, each count against its limit, and every issue `validate.mjs` finds. Without `--out`, the file goes beside the post file as `<name>.preview.html`. It prints:

```json
{
  "ok": true,
  "file": "/tmp/posts/photo.preview.html"
}
```

`file` is the absolute path. `ok` is `false` when the post has an error. The exit codes are the same as `validate.mjs`.

## Examples

`examples/posts/` holds post files in the shape SocialAPI takes. Replace `acc_YOUR_ACCOUNT_ID` with your account id before you send one.

| File | What it shows |
| --- | --- |
| [valid/text.json](examples/posts/valid/text.json) | A text post: the news, then a question |
| [valid/link.json](examples/posts/valid/link.json) | A link card with a button and a first comment |
| [valid/link-carousel.json](examples/posts/valid/link-carousel.json) | Three link cards and an end card for the Page |
| [valid/photo.json](examples/posts/valid/photo.json) | One photo with its `alt_text` |
| [valid/album.json](examples/posts/valid/album.json) | Four photos, added to the default Queue with `queue_id` |
| [valid/video.json](examples/posts/valid/video.json) | A video with a title, a category and a cover, scheduled with `scheduled_at` and its UTC offset |
| [valid/reel.json](examples/posts/valid/reel.json) | A Reel with a title and a first comment |
| [valid/story.json](examples/posts/valid/story.json) | A photo Story, with no text |

Each file in `examples/posts/invalid/` breaks one rule, and its name is the `code` that `validate.mjs` reports: `text_required`, `text_too_long`, `media_not_found`, `media_type_unsupported`, `platform_attachment_id_not_supported`, `carousel_too_many_items`, `carousel_video_not_allowed`, `media_count`, `media_kind`, `field_type`, `field_value_not_allowed`, `field_too_many_items`, `field_not_allowed`, `queue_conflict`, `scheduled_at_invalid` and `scheduled_at_past`.

## Safety and privacy

- Nothing is published, scheduled or added to a Queue before you approve the exact text, media, Page and time. A change after your yes needs a new yes. Drafts and checks need none.
- What leaves your computer at each step:
  - Writing, `validate.mjs` and `preview.mjs`: nothing. The scripts make no network request. When you open the preview, your browser loads any photo or video the post links to by `https` URL.
  - Uploading media: each local file you use goes to SocialAPI.
  - SocialAPI's validation: the post's text, media references and account ids go to SocialAPI. Nothing is published.
  - Publishing, scheduling or queueing: SocialAPI sends the post to Facebook at the time you approved.
  - Checking the status: the post id goes to SocialAPI.
- Your agent sees the files and requests you give it, as with any other task.
- The MCP server signs you in through SocialAPI and needs no key. With `socialapi-cli`, keep the key in `SOCIALAPI_API_KEY` or the CLI's login. Do not put it in a post file, a project file or a commit. The agent never prints or stores a key. If you paste a key into a chat, revoke it in the dashboard and create a new one.
- SocialAPI's privacy policy: [social-api.ai/privacy](https://social-api.ai/privacy).

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `node: command not found`, or a syntax error from a script | Install Node.js 22 or later and open a new terminal. |
| Exit code 2 and `cannot read post file` | The path is wrong, or the file is not JSON. A relative path is read from your working directory. |
| Warning `media_local_file` | Normal while drafting. The file must be uploaded before publishing: the agent does it, or asks you for a public `https` link. |
| Warning `video_duration_unchecked` | Install FFmpeg so `ffprobe` is on your `PATH`, or let SocialAPI's validation check the video. |
| Error `text_required` | Every format but the Story needs a text. Add one. |
| Error `text_too_long` | Shorten the text. `limit` and `actual` give the numbers. |
| Error `media_type_unsupported` | Use a JPEG, PNG, GIF or WebP photo, or an MP4 video. |
| Error `carousel_too_many_items` or `carousel_video_not_allowed` | An album takes 2 to 10 photos and no video. Split it into several posts, or drop some. |
| Error `media_count` or `media_kind` | The format takes another number or kind of media: a Reel takes one video, a Story one photo or video. |
| Error `field_value_not_allowed` on `content_type` | Write `reel` or `stories`, with the final s. SocialAPI publishes any other value as a normal feed post. |
| Error `field_not_allowed` on `cta_type` or `cta_link` | Set both, or neither. |
| An error that starts with `field_` | The message names the field and what it may hold. The [limits table](#limits) lists every field. |
| Warning `field_ignored` or `field_unknown` | Facebook does not use that field with this format, or at all. Remove it, or correct its name. |
| Warning `format_unknown` | Give each uploaded item a `type` (`image` or `video`), so the check can tell the format. |
| Error `scheduled_at_invalid` or `scheduled_at_past` | Give a future time with its UTC offset, such as `2030-04-02T09:00:00+02:00`. |
| Error `queue_conflict` | Choose one of publish now, a scheduled time, or the Queue. |
| `socialapi-cli` exits with code 2 and `no_credential` | Run `npx -y socialapi-cli login`, or set `SOCIALAPI_API_KEY`. |
| MCP tool calls fail with HTTP 401 | Remove the SocialAPI server from your agent and add it again to sign in again. |
| `429 validation.post_limit_exhausted` | Your plan's posts for this billing period are used up. They all come back when the next period starts. `period_end` in `GET /v1/usage` gives that time, or ask the agent for your usage. |
| `429 publishing.velocity_limit` | The Page reached 25 posts in an hour or 100 in 24 hours. Wait the time in `Retry-After`. A scheduled post goes out late by itself. |
| `409 resource.conflict` | The same text went out on this account in the last 24 hours. Look at the Page, then change the text if you still want to post. |
| `platform.facebook.auth` | Facebook access was lost. Connect the Page again, then retry. |
| `platform.facebook.reel_processing_failed` or `platform.facebook.story_processing_failed` | Facebook could not process the video. Export it again as a vertical MP4. |
| `publishing.delivery.timeout`, or a code that ends in `_timeout` | The post may be live. Look at the Page before you retry: a retry can publish it twice. |
| The first comment is missing | Add it by hand. SocialAPI does not report a first comment that failed. |
| The post stays `publishing` | Wait and ask for the status again. Do not post it a second time: it may already be live. |
| The post reads `failed` | The reason is in the post's target error. Ask the agent what failed. A retry publishes again and costs one post credit, so the agent asks first. |
| The agent ignores the skill | Name Facebook in your request. Check that the skill folder is in a folder your agent reads, then start a new session. |

SocialAPI lists its errors in the [errors reference](https://docs.social-api.ai/guides/errors).

## Compatibility

- The skill uses the Agent Skills format: one `SKILL.md` with its scripts and references. The agents in [Install](#install) read it.
- The scripts use Node.js built-ins only, with no package to install. Their tests run on Ubuntu and Windows with Node.js 22 on every change. macOS is not in that test run.
- The plugin manifests pass Claude Code's `claude plugin validate --strict`, and the `skills` CLI lists the skill.
- Claude.ai runs the scripts in its own sandbox. It reads attached files only.

## Update and uninstall

| Installed with | Update | Uninstall |
| --- | --- | --- |
| `skills` CLI | `npx skills update facebook-skill` | `npx skills remove facebook-skill` |
| Claude Code | `claude plugin update facebook-skill@facebook-skill` | `claude plugin uninstall facebook-skill@facebook-skill`, then `claude plugin marketplace remove facebook-skill` |
| Codex | `codex plugin marketplace upgrade facebook-skill` | Uninstall it in `/plugins`, then `codex plugin marketplace remove facebook-skill` |
| Gemini CLI | `gemini extensions update facebook-skill` | `gemini extensions uninstall facebook-skill` |
| Antigravity | Uninstall, then install again | `agy plugin uninstall facebook-skill` |
| Cursor | `git -C ~/.cursor/plugins/local/facebook-skill pull`, then reload the window | Delete `~/.cursor/plugins/local/facebook-skill` and reload the window |
| Copilot CLI | `copilot plugin update facebook-skill` | `copilot plugin uninstall facebook-skill` |
| GitHub CLI | `gh skill update facebook-skill` | Delete the skill folder it installed |
| Claude.ai | Upload the new zip | Remove it from **Plugins** (or **Skills**) |
| A copy by hand | Copy the new folder over the old one | Delete the folder |

What changed in each version is in [CHANGELOG.md](CHANGELOG.md).

## Support

- A problem with the skill or its scripts: open an issue on [GitHub](https://github.com/best-social-media-skills/facebook-skill/issues). Include the command, its output and your Node.js version, and never a key.
- A problem with your SocialAPI account, billing or publishing: [social-api.ai/contact](https://social-api.ai/contact). SocialAPI's documentation is at [docs.social-api.ai](https://docs.social-api.ai), and its status at [status.social-api.ai](https://status.social-api.ai).

## License

[MIT](LICENSE), copyright SocialAPI.

Not affiliated with, endorsed by, or sponsored by Meta. Facebook is a trademark of Meta.
