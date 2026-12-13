// Facebook's field rules, as https://docs.social-api.ai/platforms/facebook/publishing states them.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { previewScript, productDir, run, skillDir, tempDir, validate, writePost } from '../helpers.mjs'

const valid = join(productDir, 'examples', 'posts', 'valid')
const image = { source_type: 'media_id', source: 'img', type: 'image' }
const video = { source_type: 'media_id', source: 'vid', type: 'video' }

/** The issues of a post whose target carries `data`, as "code field" lines. */
function issues (media, data, top = {}) {
  const file = writePost(tempDir(), { text: 'Hello', media, ...top, targets: [{ account_id: 'acc_1', platform_data: data }] })
  return validate(file).json.issues.map((i) => `${i.code} ${i.field.replace('targets[0].platform_data.', '')}`)
}

describe('each format has a valid example', () => {
  const ratios = { text: null, link: null, 'link-carousel': null, photo: '0.8', video: '0.8', album: '1', reel: '0.5625', story: '0.5625' }
  for (const [name, ratio] of Object.entries(ratios)) {
    test(`${name}.json has no issue, and its preview shows the format, the title, the text and the frame`, () => {
      const file = join(valid, `${name}.json`)
      assert.deepEqual(validate(file).json.issues, [])
      const out = join(tempDir(), 'preview.html')
      assert.equal(run(previewScript, [file, '--out', out]).code, 0)
      const html = readFileSync(out, 'utf8')
      const post = JSON.parse(readFileSync(file, 'utf8'))
      assert.match(html, new RegExp(`data-format="${name.replace('-', '_')}"`))
      assert.match(html, /<strong>Facebook<\/strong>/)
      assert.doesNotMatch(html, /https?:/)
      assert.doesNotMatch(html, /<svg/)
      const title = { video: 'A night at the bakery', reel: 'Shape a sourdough in 20 seconds' }[name]
      assert.equal(html.match(/class="post-title">([^<]*)</)?.[1], title)
      if (post.text) assert.ok(html.includes(post.text.split('\n')[0]))
      if (ratio) assert.ok(html.includes(`aspect-ratio: ${ratio}"`))
      else assert.ok(!html.includes('<figure'))
    })
  }

  test('the examples use both places of platform_data, and the video and the Reel have a title there', () => {
    const posts = Object.fromEntries(readdirSync(valid).map((f) => [f, JSON.parse(readFileSync(join(valid, f), 'utf8'))]))
    const data = (p) => ({ ...p.platform_data?.facebook, ...p.targets?.[0].platform_data })
    assert.ok(Object.values(posts).some((p) => p.platform_data?.facebook))
    assert.ok(Object.values(posts).some((p) => p.targets?.[0].platform_data))
    assert.ok(data(posts['video.json']).title)
    assert.ok(data(posts['reel.json']).title)
    assert.ok(Object.values(posts).every((p) => p.title === undefined))
  })
})

describe('field rules', () => {
  test('cta_type and cta_link go together', () => {
    assert.deepEqual(issues([], { cta_type: 'SHOP_NOW' }), ['field_not_allowed cta_type'])
    assert.deepEqual(issues([], { cta_link: 'https://example.com' }), ['field_not_allowed cta_link'])
    assert.deepEqual(issues([image, image], { cta_type: 'SHOP_NOW', cta_link: 'https://example.com' }), [])
  })

  test('a key listed for another format is a warning, not an error', () => {
    assert.deepEqual(issues([image], { link: 'https://example.com' }), ['field_ignored link'])
    assert.deepEqual(issues([video], { share_to_feed: true, title: 'Tour' }), ['field_ignored share_to_feed'])
    assert.deepEqual(issues([image, image], { alt_text: 'Bread' }), ['field_ignored alt_text'])
  })

  test('an album takes 2 to 10 images and no video', () => {
    assert.deepEqual(issues(Array(10).fill(image), {}), [])
    assert.ok(issues(Array(11).fill(image), {}).includes('carousel_too_many_items media'))
    assert.ok(issues([image, video], {}).includes('carousel_video_not_allowed media[1]'))
  })

  test('a Reel takes exactly one video', () => {
    assert.deepEqual(issues([video], { content_type: 'reel', title: 'Tour' }), [])
    assert.deepEqual(issues([image], { content_type: 'reel' }), ['media_kind media[0]'])
    assert.deepEqual(issues([], { content_type: 'reel' }), ['media_count media'])
  })

  test('a Story ignores the text and the first comment, and takes the AI label on a video only', () => {
    assert.deepEqual(issues([image], { content_type: 'stories' }, { first_comment: 'Hi' }).sort(), ['field_ignored first_comment', 'field_ignored text'])
    assert.deepEqual(issues([video], { content_type: 'stories', is_ai_generated: true }, { text: undefined }), [])
    assert.deepEqual(issues([image], { content_type: 'stories', is_ai_generated: true }, { text: undefined }), ['field_ignored is_ai_generated'])
  })

  test('the singular "story" is refused: it would go out as a feed post', () => {
    assert.deepEqual(issues([image], { content_type: 'story' }), ['field_value_not_allowed content_type'])
  })

  test('a link carousel has no media and at most 10 cards', () => {
    const cards = (n) => Array.from({ length: n }, (_, i) => ({ link: `https://example.com/${i}` }))
    assert.deepEqual(issues([], { child_attachments: cards(10), multi_share_end_card: true }), [])
    assert.deepEqual(issues([], { child_attachments: cards(11) }), ['field_too_many_items child_attachments'])
    assert.deepEqual(issues([image], { child_attachments: cards(2) }), ['media_count media'])
    assert.deepEqual(issues([], { child_attachments: cards(2), link: 'https://example.com' }), ['field_ignored link'])
  })

  test('the top-level title and visibility are ignored', () => {
    assert.deepEqual(issues([], {}, { title: 'News', visibility: 'public' }).sort(), ['field_ignored title', 'field_ignored visibility'])
  })
})

describe('the playbook', () => {
  const playbook = readFileSync(join(skillDir, 'references', 'playbook.md'), 'utf8')
  const formats = ['text', 'link', 'link_carousel', 'photo', 'album', 'video', 'reel', 'story']
  const posts = [...playbook.matchAll(/^```json\n([\s\S]*?)^```/gm)].map((m) => JSON.parse(m[1]))

  test('has one post file per format, and each passes the check', () => {
    assert.equal(posts.length, formats.length)
    posts.forEach((post, i) => {
      const file = writePost(tempDir(), post)
      assert.deepEqual(validate(file).json.issues, [], formats[i])
      const out = join(tempDir(), 'preview.html')
      run(previewScript, [file, '--out', out])
      assert.match(readFileSync(out, 'utf8'), new RegExp(`data-format="${formats[i]}"`))
    })
  })

  test('names every platform_data key the check knows', () => {
    const { fields } = JSON.parse(readFileSync(join(skillDir, 'references', 'constraints.json'), 'utf8')).local
    for (const key of Object.keys(fields)) assert.ok(playbook.includes(`\`${key.replace('platform_data.', '')}\``), key)
  })
})
