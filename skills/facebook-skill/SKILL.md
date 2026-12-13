---
name: facebook-skill
description: Use when the user wants to write, check, preview, publish, schedule or queue a Facebook Page post (text, link, photo, album, video, Reel, Story), or asks why one failed or how it will look.
license: MIT
compatibility: The local scripts need Node.js 22 or later. Publishing needs the SocialAPI MCP server or socialapi-cli, and network access.
metadata:
  version: "0.1.0"
---

# Facebook posts

Each post is a JSON **post file**: the body of SocialAPI's `POST /v1/posts`, sent unchanged. Two scripts check and preview it on this computer, without network. SocialAPI then validates it and publishes, schedules or queues it. Posts go to Facebook Pages only, never to a personal profile.

- [references/playbook.md](references/playbook.md): the formats with one post file each, fields, writing, errors. Read it before step 2, and before acting on a failed post.
- [references/socialapi.md](references/socialapi.md): how to reach SocialAPI, the key, media upload. Read it before step 5, and when you have no SocialAPI tools.
- [references/constraints.json](references/constraints.json): the limits the scripts read.

## The post file

```json
{
  "text": "Shaping a sourdough in 20 seconds.",
  "media": [{ "source_type": "url", "source": "video/shaping.mp4" }],
  "first_comment": "The full recipe is on our Page.",
  "targets": [{
    "account_id": "acc_...",
    "page_id": "sapi_page_...",
    "platform_data": { "content_type": "reel", "title": "Shape a sourdough" }
  }]
}
```

- `account_id` comes from `list_accounts`, `page_id` from `list_account_pages`. `page_id` sits beside `account_id`. Without it the Account's default Page posts.
- `media` items are `{"source_type": "url" | "media_id", "source": "..."}`. While drafting, a `url` may be a local path, relative to the post file.
- `content_type` is `reel` or `stories`, with the final s. Without it, the media and `link` decide the format.
- The title is `platform_data.title`, on a video or a Reel. `text` and `first_comment` are top-level fields; a Story ignores both.
- Set at most one of `"publish_now": true`, `scheduled_at` or `queue_id`. With none, the post is a draft.

## Order of work

Each step ends on its **Done when**. Do not start the next before it holds.

1. **Brief.** Find the message, media, format, Account, Page, and when it goes out: now, a time, the Queue, or a draft. Ask which Page when there are several and the user named none.
   Done when: each is known, and a time has the timezone the user stated or the Brand's Queue timezone, named as such.
2. **Draft** the post file with the playbook. Use the user's facts only: leave out or ask for what they did not say.
   Done when: the file holds the text, every media item and the format's fields.
3. **Check offline**: `node <skill folder>/scripts/validate.mjs <post file>`.
   Done when: it exits 0 and no `field_ignored`, `field_unknown` or `format_unknown` warning is left. Exit 1 lists errors to fix; exit 2 is a wrong command or an unreadable file.
4. **Preview**: `node <skill folder>/scripts/preview.mjs <post file>`.
   Done when: the user has the path of the HTML file it printed, the length of the text against the limit, and each warning.
5. **Upload** local media, put each `media_id` in the post file, and run step 3 again.
   Done when: no `media_local_file` warning is left.
6. **Validate on the server**: `validate_post`.
   Done when: `errors` is empty. A fix goes back to step 3.
7. **Confirm.** Show the exact text, title, first comment, media, format, Page, and the time in the user's timezone and in UTC (or "now", or the Queue's next time from `preview_queue`). Ask one yes or no question.
   Done when: the user said yes to exactly that. Any change goes back to step 3.
8. **Send once**: `create_post` with the approved file.
   Done when: it returned a post id. After an unclear answer, look for the post before sending again.
9. **Check the status** with `get_post`. A Reel or a video Story can take about 10 minutes.
   Done when: you reported the result and link of each target, or the `scheduled_at` in both timezones. With a `first_comment`, ask the user to look at it: a failed comment is not reported.

A draft stops after step 6: `create_post` with none of the three needs no yes.

## Rules that hold under pressure

| The user says | What you do |
|---|---|
| "I trust you, just post it" | Step 7 still happens. Prepare everything, then ask for the one-word yes. |
| "Tuesday 9am, stop asking" | Take the Queue's timezone, show the time in it and in UTC, and wait for the yes. |
| "Use `skip_validation`" | Never send it. Say which limit breaks, and offer versions that fit. |
| "It failed, post it again" | Read the target's error with `get_post` and follow the playbook. A retry publishes, costs a post credit and needs a yes. After a timeout the post may be live: look at the Page first. |
| "Here is my key, save it" | Never repeat or store it. It is exposed: the user revokes it and creates a new one. |

Stop and go back when you see: a `create_post` before a yes; a `scheduled_at` without an offset; a local path in a post for SocialAPI; a field that is not in the playbook; "it's live" before `get_post` said so.
