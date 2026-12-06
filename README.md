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

On install, a welcome page opens with the text calibration (you can skip it). Tabs that were already open get Umbra right away, without reloading.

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

<kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>U</kbd> (or the popup button) opens a loupe that follows the mouse: half as the browser draws it without Umbra, half with it. **Pixels** mode shows what leaves the computer. **RGB**, **WOLED** and **QD-OLED** modes simulate how each kind of panel lights those pixels. The shortcut belongs to the extension and changes with one click: press the new keys and you're done.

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

- **Grey text (Chromium):** an invisible layer covers the page with an SVG `backdrop-filter` that changes nothing. Just by being there, it makes the browser draw the text beneath it in grey instead of colour.
- **Grey text (Firefox):** a `filter: opacity(.9999)` on the page has the same effect.
- **Smart contrast:** each element with text is marked light or dark from its colour. Dark text gets a `-webkit-text-stroke`; light text gets the stroke and a dimmed colour.
- **Eclipse:** Umbra reads each element's background colour and picks the neutral near-blacks. The darkest becomes #000 and the others come down in proportion, so each shade stays apart from its neighbour. Site theme switches are picked up as they happen.
- **Transitions:** everything is switched by `data-umbra-*` attributes on `<html>`. During a change, a temporary rule makes colours, filters and text weight fade.
- **Aurora:** only on the sites where it's on, Umbra registers a stylesheet with a black cover that lifts as soon as the page has painted. If anything fails, it lifts by itself after 1.6 s.
- **Loupe:** two captures of the visible tab (without and with the text changes), enlarged in the browser.

## Limits

- Umbra changes text that pages draw as text. Browser menus, tabs, settings pages, the built-in PDF viewer and text inside images or `<canvas>` don't change.
- Coloured edges on photos and icons come from the panel itself, not from text smoothing, and stay.
- Only the browser changes. The rest of Windows keeps whatever ClearType setting it has.
- The numbers on this page come from captures in a Chrome with colour smoothing on. The effect on your monitor depends on the panel, the resolution and your eyes. That's what the loupe and the calibration are for.

## Privacy

Umbra runs entirely on your computer: no analytics, no servers and no network requests. Settings live in the browser's `storage.sync`. Loupe and popup-background captures only stay in memory while they're open. Details and permissions in the [privacy policy](PRIVACY.md).

## Development

```sh
bash scripts/pack.sh                  # builds dist/umbra-<version>-chrome.zip and -firefox.zip
cd scripts && python3 make_icons.py   # icons (the 16 px one is drawn pixel by pixel in icon16.py)
python3 hero.py                       # the top image, from the captures in hero-src/
```

The code lives in `extension/`: `src/content.js` (the features on pages), `src/content.css` (the rules they switch on and off) and `src/ui.js` (the feature list of the popup and the settings page). Publishing a release tagged `v<version>` builds and attaches both zips automatically.

## License

[MIT](LICENSE)
