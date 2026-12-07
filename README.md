<p align="center">
  <img src="docs/icon-512.png" width="112" alt="Umbra icon: a pixel-art total eclipse" style="image-rendering: pixelated">
</p>
<h1 align="center">Umbra</h1>
<p align="center"><b>No text fringing. No grey where black should be.</b></p>
<p align="center">
  <a href="https://github.com/GGuilhermeAlves/Umbra/releases/latest"><img src="https://img.shields.io/github/v/release/GGuilhermeAlves/Umbra?label=release&color=1c1c1c" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Chromium-120%2B-1c1c1c?logo=googlechrome&logoColor=white" alt="Chromium 120+">
  <img src="https://img.shields.io/badge/Firefox-140%2B-1c1c1c?logo=firefoxbrowser&logoColor=white" alt="Firefox 140+">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/GGuilhermeAlves/Umbra?color=1c1c1c" alt="MIT license"></a>
</p>
<p align="center">
  <b>English</b> · <a href="README.pt-BR.md">Português (Brasil)</a><br>
  <a href="#install">Install</a> · <a href="#text-fringing">Text fringing</a> · <a href="#features">Features</a> · <a href="#which-screens-benefit">Screens</a> · <a href="#how-it-works">How it works</a> · <a href="#limits">Limits</a> · <a href="#privacy">Privacy</a>
</p>

<p align="center"><a href="docs/hero-en.png"><img src="docs/hero-en.png" width="100%" alt="The word Umbra enlarged pixel by pixel: on the left with ClearType's orange and blue edges on a #141414 background, on the right in grey on true black, with a total eclipse in the sky"></a></p>
<p align="center"><sub>The word is a real capture from Chrome with colour smoothing (like ClearType), enlarged. Left: text as ClearType draws it. Right: with Umbra.</sub></p>

Windows draws text for an LCD, with red, green and blue subpixels side by side. On WOLED and QD-OLED panels, the colour meant to sharpen each letter becomes an orange edge on one side and a bluish one on the other: that's text fringing. Umbra has the browser draw letters in shades of grey, turns the #0f0f0f of dark themes into real #000 (an OLED pixel switched off) and looks after the panel against burn-in. Every feature has its own switch and its own settings, for all sites or just one.

## Install

Runs in **Chrome, Edge, Brave, Opera, Vivaldi** (Chromium 120+) and **Firefox 140+**, from the same code. Umbra isn't in the stores yet; for now, install it by hand from the [latest release](https://github.com/GGuilhermeAlves/Umbra/releases/latest).

| Browser | Steps |
|---|---|
| Chromium | Download `umbra-<version>-chrome.zip` and extract it to a folder you'll keep. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`…), turn on **Developer mode**, click **Load unpacked** and pick the extracted folder. |
| Firefox | Download `umbra-<version>-firefox.zip` and extract it. Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and pick the folder's `manifest.json`. |

On install, **only the text fringing fix and smart contrast are on**. Eclipse, Penumbra, logo dimming, Corona, Aurora, the idle cursor and the loupe stay off until you switch each one on in the popup. A welcome page also opens with the text calibration (you can skip it). Tabs that were already open get Umbra right away, without reloading.

## Text fringing

<p align="center"><a href="docs/demo-text-en.png"><img src="docs/demo-text-en.png" width="100%" alt="A paragraph of light text on black and dark text on light, before and after Umbra, with the letters enlarged: 7,652 coloured pixels before and 0 after; below, a simulation of how a WOLED and a QD-OLED light each version"></a></p>

Captures of the same paragraph with Umbra off and on. **Coloured pixels** are text pixels where one colour channel pulls away from the others (ClearType's trace): **7,652 → 0** for light text and **7,514 → 0** for dark text. The last row draws each pixel the way a WOLED (red, white, blue and green in a row) and a QD-OLED (green on top, red and blue below) would light its subpixels.

## Features

### Text fringing fix

- **No text fringing:** text is smoothed in grey. This is the fix and it works the same on any panel, with nothing to set up.
- **Smart contrast:** grey-smoothed text tends to look a little thinner. By default dark text gets +0.2 px of weight and light text on black loses 8% of its brightness, which on OLED seems to bleed past the letter. Each has its own control.
- **Before → after calibration:** three rounds showing your text as it is now next to the option you hover, with Back and Next and a review before applying.

### Eclipse: true black

<p align="center"><a href="docs/demo-eclipse-en.png"><img src="docs/demo-eclipse-en.png" width="100%" alt="A dark video page cut in half: #0f0f0f background on the left, #000 on the right; below, the lit-pixel map: 100% without Umbra, 46% with Eclipse"></a></p>

Dark sites almost never use black: the usual background is #0f0f0f, #121212 or #1a1a1b, and every one of those pixels stays lit on an OLED. Eclipse brings those backgrounds down to #000. Slightly lighter greys (cards, menus) come down with it and keep their distance from each other, so the page doesn't turn into one black block. On this example page, lit pixels drop from **100% to 46%**. A control sets how light a grey still counts as near-black. Raise it and Eclipse also catches greys like Discord's #313338.

### Penumbra: burn-in protection, and logo dimming

<p align="center"><a href="docs/demo-penumbra-en.png"><img src="docs/demo-penumbra-en.png" width="100%" alt="A video page before and after: the channel logo over the video becomes almost transparent, and the fixed header and sidebar become 15% darker"></a></p>

What sits in the same place on screen is what marks an OLED over time.

- **Penumbra (static elements):** fixed headers and sidebars get a little darker (15% by default, 5% to 40%). Umbra only touches what is fixed and takes up real space. Players and full-screen layers are left alone.
- **Logo dimming:** the static channel logo sitting on top of YouTube videos keeps 15% of its visibility (adjustable).

### Corona: screen saver

<p align="center"><a href="docs/demo-corona-en.png"><img src="docs/demo-corona-en.png" width="100%" alt="A page left untouched and, next to it, the same tab darkened by Corona: black with an eclipse"></a></p>

When a page sits untouched for 5 minutes (1 to 30) with nothing playing, it fades to black and shows an eclipse drifting very slowly, so nothing stays in the same spot. Any mouse movement or key brings the page back, and the click that wakes it never reaches the page.

### Aurora: anti-flashbang

<p align="center"><a href="docs/demo-aurora-en.png"><img src="docs/demo-aurora-en.png" width="100%" alt="Frames captured while a white page loads: without Aurora it appears white all at once; with Aurora it rises from black in about 350 ms"></a></p>

Real frames from a white page loading. Without Aurora it appears all at once (the "flashbang"); with Aurora it rises from black in about 350 ms. By default it only acts while the system is in dark mode, which is when the flash hurts.

### Idle cursor

<p align="center"><a href="docs/demo-cursor-en.png"><img src="docs/demo-cursor-en.png" width="100%" alt="The same video page with the mouse pointer over the video and, 3 seconds later, without it"></a></p>

The mouse pointer disappears after 3 seconds without moving (1 to 10) and comes back on the first movement. That keeps one more fixed spot out of the middle of the screen during videos and long reads. Screenshots never include the pointer, so it's drawn into the image.

### Comparison loupe

<p align="center"><a href="docs/demo-loupe-en.png"><img src="docs/demo-loupe-en.png" width="100%" alt="The loupe over a title: half with coloured edges, half in grey; next to it, the same loupe drawing a QD-OLED's subpixels"></a></p>

With the loupe switched on in the popup, <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>U</kbd> (or the popup button) opens a loupe that follows the mouse: half as the browser draws it without Umbra, half with it. **Pixels** mode shows what leaves the computer. **RGB**, **WOLED** and **QD-OLED** modes simulate how each kind of panel lights those pixels. The shortcut belongs to the extension and changes with one click: press the new keys and you're done.

### Everything adjustable, per site

<p align="center"><a href="docs/demo-settings-en.png"><img src="docs/demo-settings-en.png" width="100%" alt="Umbra's popup with the All sites / orbita.video switch, and the calibration showing the current and after text side by side"></a></p>

- **Every feature switches on and off by itself**, and its settings open right below it while it's on.
- **↺ on every setting:** shows up only when the value left its default, and brings it back. The settings page also has **Reset everything**.
- **Per site:** in the popup, switch from *All sites* to the open site and your changes only apply there. The settings page lists the sites with their own settings.
- **Transitions:** turning any feature on or off fades the colours, brightness and text weight, in 450 ms by default (150 to 1000 ms, or none).
- English and Portuguese.

## Which screens benefit

| Panel | Where you find it | What to expect |
|---|---|---|
| WOLED (red, white, blue and green in a row) | Monitors and TVs with LG Display panels | Text fringing goes away. Eclipse, Penumbra and Corona help against burn-in. |
| QD-OLED (triangular subpixels) | Monitors with Samsung Display panels | The side fringing goes away. A much milder edge from the panel's own shape can remain above and below letters. |
| OLED with RGB subpixels in a row | Some laptops and newer panels | ClearType already matches the panel, so fringing is small. The other features apply the same. |
| LCD IPS, VA or TN (RGB subpixels) | Most ordinary monitors | There's no text fringing: ClearType was made for this screen and still makes text a bit sharper horizontally, so you can leave the text fix off. There's no burn-in either, since the backlight is always on: Penumbra, logo dimming and Corona aren't needed. Aurora, the idle cursor and smart contrast help the same. On VA, Eclipse makes black a little deeper; on IPS and TN it barely changes. |
| LCD with BGR subpixels, or a monitor in portrait | Some TVs and monitors, and screens rotated to portrait | ClearType gets the colour order wrong and fringing shows up. The text fix helps here too. |
| Mini-LED (IPS or VA with local dimming) | Monitors and laptops with hundreds of backlight zones | With a #000 background, Eclipse lets the backlight zones switch off for real, which cuts the halo around text on dark pages. |
| macOS (any screen) | — | macOS already draws text in grey. Smart contrast and the other features still apply. |

## How it works

- **Text fringing:** browsers usually draw letters with coloured edges, assuming the screen is an ordinary LCD. Umbra puts an invisible layer over the page, and just having it there makes the browser swap those coloured edges for grey. Text stays text (you can select, copy and search it) and nothing on the page moves.
- **Eclipse:** Umbra looks at the background colour of each part of the page. Near-blacks go down to true black, and slightly lighter greys come down with them in proportion, so cards and menus still show.
- **Penumbra, logo dimming, Corona and the cursor:** Umbra notices what always sits in the same place (fixed bars, channel logos, a page left untouched, the mouse pointer) and darkens, fades or hides it. Everything goes back to normal on the first movement or when you switch the feature off.
- **Aurora:** the page starts under a black cover, which fades away as soon as the page has finished drawing.
- **Transitions:** every change fades in or out instead of jumping.
- **It all stays on your computer:** nothing is sent anywhere. Settings live in the browser itself.

The technical details of each part are in [Development](#development).

## Limits

- Umbra changes text that pages draw as text. Browser menus, tabs, settings pages, the built-in PDF viewer and text inside images or `<canvas>` don't change.
- Coloured edges on photos and icons come from the panel itself, not from text smoothing, and stay.
- Only the browser changes. The rest of Windows keeps whatever ClearType setting it has.
- The numbers on this page come from captures in a Chrome with colour smoothing on. The effect on your monitor depends on the panel, the resolution and your eyes. That's what the loupe and the calibration are for.

## Privacy

Umbra runs entirely on your computer: no analytics, no servers and no network requests. Settings live in the browser's `storage.sync`. Loupe and popup-background captures only stay in memory while they're open. Details and permissions in the [privacy policy](PRIVACY.md).

## Development

### Layout

```
extension/
  manifest.json            Manifest V3 (pack.sh adapts it for Firefox)
  _locales/en, pt_BR/      every interface string
  src/
    settings.js            defaults, per-site settings, reading and saving
    background.js          service worker: install, Aurora, open tabs, loupe captures
    content.js             the features on pages
    content.css            the rules the features switch on and off
    antiflash(-dark).css   Aurora's black cover
    ui.js                  the feature list and the controls of the popup and the settings page
    popup.*  options.*     the popup and the settings page with the calibration
scripts/                   pack.sh, icons (icon_art.py, icon16.py, make_icons.py) and hero.py
.github/workflows/         builds the zips when a release is published
```

### How a setting reaches the page

1. **Where it's stored** (`settings.js`). Everything goes to `storage.sync` under two keys. `cfg` holds only what differs from the defaults (`DEFAULTS`). `sites` holds, for each site (without `www.`), only what differs from `cfg`. The value that applies on a page is `{ ...DEFAULTS, ...cfg, ...sites[site] }`. `SITE_KEYS` lists which settings can be per site. Transitions and the loupe's zoom and shortcut, for example, apply everywhere.
2. **Who saves it** (`ui.js`). The popup and the settings page build their cards from the same list (`SCHEMA`). Each click updates the screen at once, and saving waits 350 ms, because `storage.sync` only accepts about two writes per second. In the "this site" scope the change goes to `sites`. ↺ goes back to the default, or on a site to the value for all sites.
3. **Who applies it** (`content.js`). It runs in every page and frame from the start of loading (`document_start`). When `storage` changes, it works out the settings again and calls `apply()`, which switches each feature on or off.
4. **How it shows** (`content.css`). No feature styles elements directly: they set `data-umbra-*` attributes on `<html>` (such as `data-umbra-black`), and `content.css` only acts while the attribute is there. Turning something off means removing the attribute.
5. **Transitions.** Every change goes through `change()`, which sets `data-umbra-fading` on `<html>` in the same instant as the change. While it's there, a rule makes colours, filters and text weight fade. It's removed when the fade ends, so it never gets in the way of the site's own animations.

### The features inside

- **Text fringing fix.** In Chromium, an `<umbra-aa>` element covers the page with `backdrop-filter: url(#umbra-aa-noop)`, an SVG filter (a 0 px `feOffset`) that changes nothing but makes the browser draw the text beneath it in grey. It always stays the last child of `<html>`, and the `MutationObserver` puts it back there if the site adds something after it. In Firefox, `<html>` gets `filter: opacity(.9999)`.
- **Smart contrast.** Text is walked with a `TreeWalker` and the parent of each piece is marked light (`data-umbra-t="l"`, luminance above 0.45) or dark (`"d"`). Dark text gets `-webkit-text-stroke-width`. Light text keeps its original colour in `--umbra-r/g/b` and is redrawn as `rgb(calc(var(--umbra-r) * var(--umbra-ld)) …)`, so changing the brightness is just changing `--umbra-ld` on `<html>`.
- **Eclipse.** For each element it reads `background-color` and accepts neutral near-blacks: brightest channel up to the chosen limit (40 by default) and little difference between channels. The darkest one found (`b`) becomes 0, and every channel `v` of the others becomes `(v − b) × L / (L − b)`, where `L` is the limit. The result goes into `--umbra-kb`, which is why cards and menus still stand out from the background. If the site switches theme (a `class` or `data-theme` change on `<html>` or `<body>`), it all runs again.
- **Scanning.** Eclipse, Penumbra and smart contrast go through the page bit by bit, in slices of up to 14 ms inside `requestIdleCallback`, so scrolling never stutters. New elements join the queue through the `MutationObserver`.
- **Penumbra.** Marks `fixed` or `sticky` elements covering at least 1.5% of the screen with `data-umbra-s`, skipping videos, images, frames and full-screen layers. It looks again when scrolling stops, because sticky headers only appear while scrolling.
- **Logo dimming.** CSS only: YouTube watermark selectors (`.ytp-watermark`, `.iv-branding`…) at the chosen opacity.
- **Corona and idle cursor.** They listen to mouse, keyboard, scrolling and touch. Every 5 s, Corona checks that the tab is visible, the time has passed and no `<video>` or `<audio>` is playing. Its screen lives in a closed Shadow DOM, so the site can't touch it.
- **Aurora.** `background.js` registers `antiflash.css` with `scripting.registerContentScripts` only on the sites where it's on (the rest go into `excludeMatches`), so a site with Aurora off never gets the cover. The cover is a black `html::after`. `content.js` lifts it two frames after `DOMContentLoaded`, and a CSS animation lifts it on its own after 1.6 s in case the script fails.
- **Loupe.** Takes two captures with `tabs.captureVisibleTab`, through `background.js`: one with the text without Umbra's changes (switched off for an instant) and one with them, 560 ms apart because of the browser's capture limit. It then enlarges both in a `<canvas>`. In the panel modes, each pixel is redrawn as that panel's subpixels.
- **Shortcut.** It belongs to the extension, not the browser. It's saved as `Alt+Shift+KeyU` (using `KeyboardEvent.code`, which doesn't change with the keyboard layout). If it's pressed inside a frame, the request goes through `background.js` to the top page.

### Frames, open tabs and updates

- Inside frames, per-site settings follow the site in the address bar (`location.ancestorOrigins`). Corona, Penumbra and the loupe only run in the top page.
- On install or update, `background.js` injects `content.css` and the scripts into tabs that were already open, so everything works without reloading.
- Each copy of `content.js` gets a generation number (`window.__umbraGen`). When a new copy arrives, the old one stops observing and removes its own layer instead of fighting the new one.

### Adding a feature

1. Put the default in `DEFAULTS` (`settings.js`) and, if it can vary per site, in `SITE_KEYS`.
2. In `content.js`, write an object with `set(on)` that only switches a `data-umbra-*` attribute, and call it inside `change()` in `apply()`.
3. Write the rule in `content.css`, always starting with `html[data-umbra-…]`.
4. Add the card to `SCHEMA` in `ui.js`, with its settings.
5. Add the `f_<key>`, `f_<key>_d` and `o_<setting>` strings to both `messages.json`.

### Commands

```sh
bash scripts/pack.sh                  # builds dist/umbra-<version>-chrome.zip and -firefox.zip
cd scripts && python3 make_icons.py   # icons (the 16 px one is drawn pixel by pixel in icon16.py)
python3 hero.py                       # the top image, from the captures in hero-src/
```

To try it, load the `extension/` folder in `chrome://extensions` (Load unpacked) or `about:debugging` in Firefox, and use the loupe in Pixels mode to see before and after. Publishing a release tagged `v<version>` builds and attaches both zips automatically.

## License

[MIT](LICENSE)
