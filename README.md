# Terminal80

A compact, text-mode style for **phpBB 3.3**, made to look like an 80-column DOS screen.
One monospace font at one size, no pictures, no rounded corners and as little empty space as possible.
It has a dark and a light mode, and the colours are inspired by [astronet.dk](https://www.astronet.dk).

![Board index in dark mode](screenshots/index-dark.png)

| Topic in light mode | Phone, dark mode |
| --- | --- |
| ![Topic view in light mode](screenshots/topic-light.png) | ![Topic view on a phone](screenshots/phone-dark.png) |

## Features

- **Text mode:** monospace everywhere and one character size, using the whole width of the screen.
  Lists adapt to the room they actually get: a forum list squeezed next to a sidebar drops its columns
  instead of breaking names into one letter per line.
- **Dark and light mode:** follows the device setting until the reader picks one with `[Dark]` / `[Light]`
  in the title bar. The choice is remembered in that browser.
- **Images off by default:** every image in a post becomes one line of text, such as `[IMG] m31_mosaic.jpg 44.8 KiB`.
  Click the line to show that one image, or use `[Show img]` to turn images on everywhere.
  Hidden images are not downloaded: post images are lazy-loaded, so the browser only fetches the ones being shown.
- **No decoration:** avatars, rank pictures, forum and topic icons and signature images are hidden.
  Smilies are shown as their text code, so `:)` stays `:)`.
- **Other attachments** become one line: `[ZIP] settings.zip (340 KiB) Downloaded 14 times`.
- **Phones:** forum lists take two lines per forum, and posts put the name and time above the text, so the text gets the full width.
- **Recent Topics:** the side box from the [Recent Topics](https://github.com/sajaki/RecentTopics) extension (avathar/recenttopics) is styled to match.
- **Danish labels** for the switches (`[Mørk]`, `[Lys]`, `[Vis billeder]`) when the board language is Danish. Everything else uses the board's own language files.

## Requirements

- phpBB **3.3.x** (built and tested on 3.3.19)
- The **prosilver** style installed. Terminal80 is a child of prosilver, so it stays installed but doesn't need to be active.

## Install

1. Copy the `terminal80` folder into your board's `styles/` folder, so you have `styles/terminal80/style.cfg`.
2. In the Administration Control Panel go to **Customise → Styles → Install Styles** and install **Terminal80**.
3. Optionally make it the default style, or let members choose it in their User Control Panel.
4. **Purge the cache** (ACP front page → *Purge the cache*). This matters: phpBB caches how posts are turned into HTML,
   and the purge makes post images use Terminal80's lazy loading.

### Recommended board settings

These are optional, but go well with the style:

- **Attachment thumbnails:** ACP → Posting → Attachment settings → *Create thumbnail* = Yes, with a maximum thumbnail width of about 600 px.
  Readers who turn images on then load small previews, and the full picture is one click away.
- **Avatars:** Terminal80 hides avatars but the browser still downloads them. To save that traffic on a board where everyone uses Terminal80,
  turn avatars off in ACP → Board configuration → Avatar settings.

## Updating phpBB

Terminal80 changes very little of prosilver. Six templates are copied from prosilver 3.3.19, and every change in them is marked with a `Terminal80` comment:

| File | Change |
| --- | --- |
| `template/overall_header.html`, `template/simple_header.html` | A tiny script in `<head>` applies the saved mode and image setting before the page is drawn. The header also gets the `[Dark]` and `[Show img]` switches. |
| `template/overall_footer.html`, `template/simple_footer.html` | Loads `terminal80.js`, and adds "Style: Terminal80" to the footer. |
| `template/bbcode.html`, `template/attachment.html` | Adds `loading="lazy"` to post images. |

When a new phpBB release changes one of these prosilver files, copy the new file over and redo the marked change.
Everything else comes from prosilver automatically.

## Files

```
terminal80/
  style.cfg
  template/   six prosilver templates with small changes, plus terminal80.js
  theme/      stylesheet.css (loads prosilver's layout CSS), terminal80.css (the look)
```

The colours are CSS variables at the top of `theme/terminal80.css`, one set for light and one for dark,
so another colour scheme only means changing those lines.

## Limitations

- Text mode has one character size, so the `[size]` BBCode has no effect.
- Post icons and topic icons are pictures, so they are not shown. The post icon choice is hidden on the posting page.
- Smiley pictures are still fetched once before they are swapped for text. They are tiny and cached.
- Without JavaScript, images are shown and the switches are hidden. The colours still follow the device's dark or light setting.
- Tested in Chromium (desktop and phone sizes).

## License

[GNU General Public License v2](LICENSE), the same as phpBB.
