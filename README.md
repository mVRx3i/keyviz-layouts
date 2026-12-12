# Keyviz Layouts

<div>
   <img src="https://img.shields.io/github/v/release/mVRx3i/keyviz-layouts?style=flat-square" alt="Release">
   <img src="https://img.shields.io/github/downloads/mVRx3i/keyviz-layouts/total?style=flat-square" alt="Downloads">
   <img src="https://img.shields.io/github/license/mVRx3i/keyviz-layouts?style=flat-square" alt="License">
   <img src="https://img.shields.io/badge/platform-Windows-lightgrey?style=flat-square" alt="Platform">
</div>

Keyviz shows your key presses and mouse actions on screen while you type. Use it for tutorials, presentations and recordings, so the viewer sees every shortcut you use.

<p>
   <img src="previews/overlay-basic.webp" width="130" alt="Keycaps with icons, text and a press count">
   <img src="previews/overlay-combo.webp" width="256" alt="A combination of two modifier keys and a mouse button">
   <img src="previews/mouse.webp" width="211" alt="A drag key, the cursor ring and a mouse button icon">
</p>

> **Unofficial Windows fork.** This repository is a fork of [mulaRahul/keyviz](https://github.com/mulaRahul/keyviz), based on upstream `v2.1.2` (commit `77024da`). It is maintained and tested on Windows only. For the original project, see [mulaRahul/keyviz](https://github.com/mulaRahul/keyviz).

## What this fork adds

**Keyboard layouts**

- Labels follow the physical key you press. **US QWERTY**, **Spanish QWERTY** and **French AZERTY** are supported.
- The layout is detected from Windows at startup. You can also pick one by hand, or press **Detect** to read it again.
- **AltGr** shows as one key, not as Ctrl plus Alt.

**Settings window**

- Five sections: **Application**, **Screen**, **Keys**, **Mouse** and **About**.
- Its own title bar, a collapsible sidebar and collapsible sections.
- Custom accent colors, compact descriptions, and a dark theme by default.

**Keycaps**

- **Font picker**: search the fonts installed on your computer.
- **Text size**, **icon size**, **letter spacing**, **bold text** and **bold icons** with an icon stroke width.
- **Four profiles**: Minimal, Laptop, Low Profile and PBT, with an adjustable lower plate.
- **Fit to content**: the keycap grows with the label.
- **Gradients**: start color, end color and angle, per key family.
- Press count badge, secondary character on <kbd>Shift</kbd> and text capitalisation.

**Screen and mouse**

- Pick the display that shows the overlay, with a hint when Windows is not in Extend mode.
- Cursor highlight, button indicator and drag, set up in their own section.

**Fixes**

- Keys no longer stay stuck after <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Del</kbd> or <kbd>Win</kbd>+<kbd>L</kbd>. Windows sends these keys to the secure desktop, so the release event never arrives; a small watchdog asks Windows for the real state and clears the key.
- Held combinations keep their order, and a repeated key press no longer breaks a shortcut such as <kbd>Shift</kbd>+<kbd>F10</kbd>.

**Other**

- Five interface languages: English, Spanish, French, Simplified Chinese and Traditional Chinese.
- Calendar versions (`YY.M.D`) and an update check against this fork's releases.
- The Pro and Discord promos of the original project are removed.

## Settings

<p>
   <img src="previews/settings-application.webp" width="420" alt="Application settings, with the keyboard layout menu open">
   <img src="previews/settings-keys.webp" width="420" alt="Key settings, with the sidebar collapsed">
</p>

### Application

- **Interface language**: English, Spanish, French, Simplified Chinese or Traditional Chinese.
- **Keyboard layout**: detected from Windows, or chosen by hand. **Detect** reads it again.
- **Interface appearance**: Light, Dark or System.
- **Advanced colors**: change the two accent colors used by the window.
- **Compact descriptions**: shorter help texts.
- **Show the notices again**: brings back the startup notices you dismissed.

### Screen

- **Display**: which monitor shows the overlay.
- **Position**: alignment and margin from the screen edge.
- **Permanence**: how long a key stays on screen, how many groups stay visible, and an option to keep keys until a new press replaces them.
- **Animation**: fade, zoom, float or slide, with its duration.

### Keys

- **Input**: show all keys, only modifiers, or a custom list.
- **Preset**: Minimal, Laptop, Low Profile or PBT, with import, export and reset of the whole style.
- **Content**: alignment, overall size, variant (icon, text or short text), text capitalisation, font, text size, bold text, letter spacing and press count.
- **Colors**, **Border** and **Background**: color, gradients, thickness and transparency.

### Mouse

- **Cursor highlight**: ring on click, or a permanent ring, with size and color.
- **Button indicator**: button and scroll icons next to the cursor.
- **Drag**: how a drag is shown.

### About

- Version, update check, source code link and license.

## Installation

Download the latest installer from the **[releases page](https://github.com/mVRx3i/keyviz-layouts/releases/latest)**.

The MSI installer is **not signed**, so Windows SmartScreen may show *"Windows protected your PC"*. Click **More info → Run anyway** to continue.

## Versions and updates

Releases use calendar versions in `YY.M.D` format. For example, `26.12.12` means **12 December 2026**.

The app checks this fork's latest release once per version at startup. You can also check by hand in **Settings → About**; the button opens the release page.

## Build from source

You need [Node.js](https://nodejs.org/), [Rust](https://www.rust-lang.org/tools/install) and the [Tauri](https://v2.tauri.app/start/prerequisites/) prerequisites for Windows.

```bash
git clone https://github.com/mVRx3i/keyviz-layouts.git
cd keyviz-layouts
npm install
npm run tauri build -- --bundles msi
```

The installer is written to `src-tauri/target/release/bundle/msi/`.

## License

This fork is distributed under the **GNU General Public License v3.0**. See [LICENSE](LICENSE) for the full text.

It is based on upstream Keyviz `v2.1.2` (commit `77024da`) by **Rahul Mula**. Modifications © 2026 mVRx3i. The original copyright and license notices are preserved.

## The original project

- Original repository: [mulaRahul/keyviz](https://github.com/mulaRahul/keyviz)
- GitHub Sponsors: [Sponsor @mularahul](https://github.com/sponsors/mularahul)

---

Built with 🦀 and ❤️ using <a href="https://v2.tauri.app/">Tauri</a>.
