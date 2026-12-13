# Facebook playbook: formats, writing and errors

The limits here are the ones in `references/constraints.json`. When they differ, that file wins. `validate_post` has the last word.

## Formats

The media decide the format, unless `content_type` or a link field does.

| Format | What makes it | Rules |
|---|---|---|
| Text | No `media`, no `link` | Up to 63,206 characters, as in every format |
| Link | No `media`, `platform_data.link` | One preview card, with an optional button |
| Link carousel | No `media`, `platform_data.child_attachments` | 2 to 10 cards, each with its own `link` |
| Photo | One image | JPEG, PNG, GIF or WebP, up to 10 MB |
| Album | 2 to 10 images | Images only. A video among them is an error |
| Video | One video | MP4 is the safe choice. Up to 4 GB and 240 minutes |
| Reel | One video and `content_type` `reel` | Vertical 9:16, 3 to 90 seconds, at least 540 x 960 px, 24 to 60 frames a second |
| Story | One photo or video and `content_type` `stories` | Gone after 24 hours. `text` and `first_comment` are ignored. Video: 9:16, 3 to 60 seconds |

Posts go to Facebook Pages. A personal profile cannot be posted to: offer a Page, or the text to paste by hand.

## One post file per format

Replace `acc_...` with the id from `list_accounts`, and add `"page_id"` beside it when the Account has several Pages. `media_id` values come from the upload.

### Text

```json
{
  "text": "We open an hour earlier from Monday: 6:00, every weekday.\n\nWhat should be warm on the counter when you walk in?",
  "targets": [{ "account_id": "acc_..." }]
}
```

- **Hook:** the news itself is the first sentence. No greeting, no "We are excited to announce".
- **Structure:** the news, a blank line, then one question people can answer in a few words.

### Link

```json
{
  "text": "The autumn menu is out: squash, chestnuts and an apple tart.",
  "first_comment": "Tables for the weekend: 555 0142.",
  "targets": [{
    "account_id": "acc_...",
    "platform_data": {
      "link": "https://example.com/menu",
      "cta_type": "LEARN_MORE",
      "cta_link": "https://example.com/menu"
    }
  }]
}
```

- **Hook:** say what the reader finds behind the link.
- **Structure:** one or two sentences. The card carries the address, so do not repeat it in `text`.
- The card shows the linked page's own picture (`og:image`). 1200 x 630 px fits without a crop.
- `cta_type` and `cta_link` go together or not at all. Leave the button out when the user asked for none.
- A photo or a video replaces the card: `link` is not sent with one. An album takes it.

### Link carousel

```json
{
  "text": "Three new pieces of furniture, each made to order.",
  "targets": [{
    "account_id": "acc_...",
    "platform_data": {
      "child_attachments": [
        { "link": "https://example.com/stool", "name": "Oak stool", "description": "Three legs, no screws" },
        { "link": "https://example.com/bench", "name": "Ash bench" },
        { "link": "https://example.com/shelf", "name": "Elm shelf" }
      ]
    }
  }]
}
```

- **Hook:** say what the cards have in common.
- Each card needs a `link`; `name`, `description` and `picture` (a public image URL) are optional. Give each card a short `name`.
- Set neither `link` nor `media` beside the cards.
- `multi_share_optimized: true` lets Facebook choose the order. Leave it out when the order matters.

### Photo

```json
{
  "text": "The rye loaf is back on Saturday.\n\nReply with a name and we keep one for you.",
  "media": [{ "source_type": "media_id", "source": "<media_id>", "type": "image" }],
  "targets": [{
    "account_id": "acc_...",
    "platform_data": { "alt_text": "A dark rye loaf cut in half on a floured board" }
  }]
}
```

- **Hook:** the picture stops people and the first line says why it matters.
- A 4:5 picture (1080 x 1350 px) takes the most room on a phone. Keep text and logos away from the edges.
- Write `alt_text` from the picture itself. When you cannot see the picture, ask.

### Album

```json
{
  "text": "Saturday market, from the first crate to the last loaf.\n\nWhich stall did you come for?",
  "media": [
    { "source_type": "media_id", "source": "<media_id 1>", "type": "image" },
    { "source_type": "media_id", "source": "<media_id 2>", "type": "image" },
    { "source_type": "media_id", "source": "<media_id 3>", "type": "image" }
  ],
  "targets": [{ "account_id": "acc_..." }]
}
```

- **Hook:** put the strongest picture first, and one caption that holds for all of them.
- Use one size for every picture: 1080 x 1080 px renders best.
- More than 10 pictures, or a video with them: offer separate posts, or fewer pictures. Never choose which to drop.
- An album goes out whole or not at all, so a failed one can be sent again whole.

### Video

```json
{
  "text": "How one deck oven bakes 60 loaves before sunrise.",
  "media": [{ "source_type": "media_id", "source": "<media_id>", "type": "video" }],
  "targets": [{
    "account_id": "acc_...",
    "platform_data": {
      "title": "A night at the bakery",
      "content_category": "FOOD_HEALTH",
      "cover_url": "https://example.com/media/night-cover.jpg"
    }
  }]
}
```

- **Hook:** the first seconds show the subject. The text says what the video shows.
- 30 to 60 seconds suits most videos. Many people watch without sound: put key words on the picture.
- `cover_url` is a public JPG or PNG up to 10 MB. If it cannot be used, the video goes out with the cover Facebook picks, and no error says so.

### Reel

```json
{
  "text": "Shaping a sourdough in 20 seconds. #sourdough",
  "media": [{ "source_type": "media_id", "source": "<media_id>", "type": "video" }],
  "targets": [{
    "account_id": "acc_...",
    "platform_data": { "content_type": "reel", "title": "Shape a sourdough" }
  }]
}
```

- **Hook:** the first three seconds show the result, an unexpected shot, or a promise with a number. Never a greeting.
- The Reel also goes to the Page's feed. `share_to_feed: false` keeps it in the Reels tab.
- A video that is not 9:16 or is longer than 90 seconds: offer a video post, or ask for another cut.

### Story

```json
{
  "media": [{ "source_type": "media_id", "source": "<media_id>", "type": "image" }],
  "targets": [{ "account_id": "acc_...", "platform_data": { "content_type": "stories" } }]
}
```

- **Hook:** one idea in large words, drawn in the picture. Words sent in `text` are lost.
- The photo or video must not have been in an earlier post: Facebook refuses it. Ask for a fresh file.
- JPEG is the safe choice for a photo. Keep a PNG under 1 MB.
- `story`, without the final s, publishes a normal feed post.

## Writing

- **The key message comes first.** Facebook cuts a long post behind "See more".
- **Short wins.** Posts of 1 to 80 characters do best, and few should pass 80 words.
- One short paragraph, a second one for details when needed, then one thing to do.
- A real, specific question brings comments.
- One or two hashtags at most, or none.
- Invent nothing. A price, an hour or a place the user did not give stays out, or becomes a question.

## Fields

These keys go in a target's `platform_data`, or in `platform_data.facebook` on the post. A key used with another format is not sent: `validate.mjs` warns with `field_ignored`.

| Key | Formats | What it holds |
|---|---|---|
| `content_type` | Reel, Story | `reel` or `stories` |
| `link` | Text and link, album | The address of the preview card |
| `cta_type`, `cta_link` | Text and link, album | The button, such as `SHOP_NOW` or `LEARN_MORE`, and its address |
| `child_attachments` | Link carousel | 2 to 10 cards: `link`, `name`, `description`, `picture` |
| `multi_share_optimized`, `multi_share_end_card` | Link carousel | `true` lets Facebook order the cards; `true` adds a last card for the Page |
| `title`, `cover_url` | Video, Reel | The title, which `preview.mjs` shows, and the address of the cover picture |
| `share_to_feed` | Reel | `false` keeps the Reel out of the feed |
| `is_ai_generated` | Reel, video Story | `true` tells Facebook the video was made or edited with AI |
| `alt_text` | Photo | A description of the photo |
| `no_story` | Photo, video | `true` adds the media without an update in the Page's feed |
| `content_category` | Video | One of 18 values, in `constraints.json` |
| `content_tags` | Video | A list of numeric Page or profile ids |
| `embeddable`, `secret`, `social_actions` | Video | `true` or `false`: allow embeds, hide it from the Page's video list and search, allow likes and comments on embeds |
| `min_age`, `max_age` | Text and link, photo, video, album | The audience's age, a number from 13 to 65 |
| `countries` | Text and link, photo, video, album | A list of two-letter country codes, such as `["FR", "BE"]` |
| `place` | All but the Story | The numeric Page id of a place |

Nothing in `platform_data` is required. The post's top-level `title` and `visibility` do nothing on Facebook. `first_comment` works on every format but the Story.

## What only SocialAPI or Facebook checks

`validate.mjs` passes these, so look at them yourself:

- A link carousel has at least 2 cards, and each has a `link`.
- `max_age` is at least `min_age`, and both are from 13 to 65.
- A Reel or a video Story is 9:16 and has the right length.
- `cover_url` and the links start with `http://` or `https://`.
- A Story's file is new.

`validate.mjs` is stricter than SocialAPI on one point. It refuses any `content_type` other than `reel` and `stories`, in lower case. SocialAPI only warns, then publishes a feed post.

## When something goes wrong

Read `get_post`: each failed target has an error with a code and a message. A retry (`retry_post`) sends only the failed targets again. It publishes, so it needs a yes, and it costs one post credit.

| Code | What happened | What to do |
|---|---|---|
| `publishing.validation_failed` | The post breaks a rule; `error.meta.issues` lists them | Fix the post file, go back to the offline check |
| `resource.conflict` | The Account published the same text in the last 24 hours | Look at the Page: it may be the post you wanted. Otherwise change the text |
| `publishing.velocity_limit` | The Page reached 25 posts in an hour or 100 in 24 hours. Nothing was sent | Wait the time in `Retry-After`. A scheduled post goes out late by itself |
| `validation.post_limit_exhausted` | The plan's posts are used up | The user waits for the next period or changes plan |
| `publishing.media.untyped_url` | The address does not tell the file's type | Upload the file and use its `media_id` |
| `publishing.media.url_unreachable` | The address answered 401, 404 or 410 | Upload the file, or ask for a public address |
| `platform.facebook.auth`, `platform.facebook.230`, `account.reconnection_required` | Access to the Page was lost | The user connects the Account again; then retry |
| `account.permission_missing` | The Account does not have the `posts.write` permission in SocialAPI | Add the permission to the Account, then retry |
| `publishing.delivery.page_resolve_failed` | The Page was not found | Run `list_account_pages`, take the right `page_id`, or connect again |
| `platform.facebook.100` | The object does not exist, or the Page lacks a permission | Read the message, check the Page and the media address, or connect again |
| `platform.facebook.rate_limit` | Facebook slows this Page down | Wait, then retry |
| `platform.facebook.api_error` | Facebook had a problem | Wait, look at the Page, then retry |
| `platform.facebook.reel_processing_failed`, `platform.facebook.story_processing_failed` | Facebook could not process the video | Ask for another export: MP4, 9:16, the length in the table under Formats. The same file would fail again |
| `platform.facebook.reel_timeout`, `platform.facebook.story_timeout` | Facebook did not finish in about 10 minutes | Look at the Page before any retry: it may be there |
| `publishing.delivery.timeout` | SocialAPI did not finish sending in 15 minutes. The post may be live | Ask the user to look at the Page. Retry only when it is not there |

A target that still reads `publishing` has not failed. Read it again, and do not retry.

After publishing, only the text of a text, photo or album post can be changed. A video, a Reel and a Story keep theirs.

## Local limits

`references/constraints.json` holds a `local` object with what SocialAPI's limits do not carry:

| Key | Value | Read by | Meaning |
|---|---|---|---|
| `formats` | 8 formats | both | What makes each format and the media it takes, as in the table under Formats |
| `fields` | 24 fields | both | What each field holds and the formats it works on, as in the table under Fields |
| `crop_aspect_ratio` | 0.8 | `preview.mjs` | Width divided by height of the frame a photo or a video is shown in. An album sets 1; a Reel and a Story set 0.5625 |
