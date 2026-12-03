# [Keyviz](https://keyviz.org)

<div>
   <img src="https://img.shields.io/github/v/release/mulaRahul/keyviz?style=flat-square" alt="Releases">
   <img src="https://img.shields.io/github/downloads/mulaRahul/keyviz/total?style=flat-square" alt="Downloads">
   <img src="https://img.shields.io/github/stars/mulaRahul/keyviz?style=flat-square" alt="Stars">
   <img src="https://img.shields.io/github/license/mulaRahul/keyviz?style=flat-square" alt="License">
   <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-lightgrey?style=flat-square" alt="Platform Support">
</div>

Keyviz is a **free and open-source** tool that visualizes your keypresses and mouse actions in real-time. Let your audience know what handy shortcuts you're pressing during tutorials, presentations, collaborations, or whenever you need.

> **Fork note:** This repository is a fork of [mulaRahul/keyviz](https://github.com/mulaRahul/keyviz). It keeps the upstream application and adds keyboard-layout support plus keycap typography options. The upstream project remains the original source for Keyviz.

### What this fork adds

- Automatic keyboard-layout detection on Windows, with manual overrides for **US QWERTY**, **Spanish QWERTY**, and **French AZERTY**.
- Correct labels based on physical key position, independent of the interface language.
- AltGr combinations treated as a single key event on Windows.
- A searchable font picker that uses the fonts installed on your computer.
- Separate **Bold Text** and **Bold Icons** options, plus an adjustable icon stroke width.
- The same typography in the live overlay, press-count badge, and Custom Filter preview.
- Compatibility with existing settings and exported keycap styles.

## ⌨️ Keypress & 🖱️ Mouse Actions
Along with normal keys, you can also visualize mouse actions like <kbd>Cmd</kbd> + <kbd>Click</kbd>, <kbd>Alt</kbd> + <kbd>Drag</kbd>, etc.

<img src="previews/visualization.png" alt="Keystroke Visualization" width="450">

Display mouse clicks and scroll wheel movements alongside your cursor.

<img src="previews/mouse-indicator.gif" alt="Mouse Indicator" width="450">

</br>

## ⚙️ Full Customization
Don't settle for defaults. Every aspect of the visualization is under your control:
- **Styling:** Change colors (modifier vs. regular keys), size, layout, border, and background.
- **Filtering:** Control which keys are shown using hotkey or custom filters.
- **History:** Keep a visual trail of your recent inputs.
- **Position:** Move the visualization to any part of your screen.
- **Animations:** Customize how inputs appear and disappear with preset entry and exit animations.

</br>

<img src="previews/settings.png" alt="Settings Panel" width="600">

</br>

## ⌨️ Keyboard Layouts

Keyviz labels each key by its **physical position**, so the symbol shown on screen matches the key you actually pressed. Three layouts are supported:

- **US QWERTY**
- **Spanish QWERTY**
- **French AZERTY**

The interface language and the keyboard layout are independent. You can use Keyviz in Spanish while typing on a US keyboard, or the other way around.

### Automatic detection

On Windows, Keyviz reads the active keyboard layout from the operating system when it starts (`GetKeyboardLayout`) and maps it to one of the supported layouts:

| Windows language ID | Layout |
| --- | --- |
| `0x0409` | US QWERTY |
| `0x040A`, `0x0C0A` | Spanish QWERTY |
| `0x040C` | French AZERTY |

The detected layout is saved to `store.json`, so it is remembered on the next launch. If Windows reports an unknown layout, Keyviz falls back to **US QWERTY**. Automatic detection is currently implemented on Windows; other platforms start from US QWERTY.

On Windows, <kbd>AltGr</kbd> is reported as a synthetic left <kbd>Ctrl</kbd> press followed by <kbd>AltGr</kbd>. Keyviz collapses that pair into a single <kbd>AltGr</kbd> key, so combinations such as <kbd>AltGr</kbd> + <kbd>E</kbd> are displayed correctly instead of showing an extra Ctrl.

### Manual override

Open **Settings → General → Keyboard Layout** and choose another layout from the dropdown. Your choice is saved immediately and takes priority over automatic detection on future launches. Use the **Detect** button to ask Windows for the current layout again and replace the manual choice.

</br>

## 🔤 Keycap Typography

Open **Settings → Keycap → Text** to customize how keycap labels look.

### Font

The **Font** picker is searchable and lists the fonts **installed on your computer**, not a fixed built-in list. The list is read from Windows at runtime through GDI (`EnumFontFamiliesExW`), so a font you install later appears without updating Keyviz. Type in the search box to filter by name, or clear it to return to the default **Inter Variable**.

The font applies to **text only**: letters, numbers, symbols, and the press-count badge. SVG icons keep their own shape. Decorative or very wide fonts can overflow a keycap; if that happens, reduce the text size in the same section.

### Bold Text and Bold Icons

Two independent switches control weight:

- **Bold Text** makes labels and symbols heavier.
- **Bold Icons** thickens SVG icons. When enabled, an **Icon Stroke Width** slider appears with a range of `1.5–3.0` (default `2.25`).

The same typography is used in the live overlay, the press-count badge, and the **Custom Filter** keyboard preview, so the settings match what viewers see.

### Persistence and export

Typography settings are saved with the rest of the keycap style. Exporting a style includes the font and bold options; importing an older style fills any missing fields with their defaults. The selected keyboard layout is intentionally **not** part of exported styles.

</br>

## 📥 Installation

### Windows & macOS
You can download the latest version of Keyviz from this fork's **[GitHub Releases](https://github.com/mVRx3i/keyviz-layouts/releases)** page, or from the **[upstream releases](https://github.com/mulaRahul/keyviz/releases)** page for the original application.

*   **Windows:** Download the `.msi` installer, run it, and follow the steps.
*   **macOS:** Download the `.dmg`. 
    **Note:** Keyviz requires **Input Monitoring** and **Accessibility** permissions. Enable them here:
    `Settings > Privacy & Security > Input Monitoring & Accessibility`

    **"keyviz.app is damaged and can't be opened" ([#420](https://github.com/mulaRahul/keyviz/issues/420)):** This is a Gatekeeper warning, not an actual corrupted download — it appears because the release isn't notarized by Apple. Move Keyviz into `/Applications` first, then clear the quarantine attribute in Terminal:
    ```bash
    xattr -cr /Applications/keyviz.app
    ```

### Linux (x11)
Keyviz is compatible with Linux using the X11 protocol. Currently, you can try it out by following the build instructions below.

</br>

## 🛠️ Build Instructions

If you want to contribute or build the latest features from the source, ensure you have [Node.js](https://nodejs.org/) and [Tauri](https://v2.tauri.app/start) set up on your system.

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/mVRx3i/keyviz-layouts.git
    cd keyviz-layouts
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Build the executable:**
    ```bash
    npx tauri build
    ```

<br/>


## 💖 Support the Project

*   **Star the Repo:** It helps others discover the project!
*   **GitHub Sponsors:** [Sponsor @mularahul](https://github.com/sponsors/mulaRahul)
*   **Keyviz Pro:** Get access to exclusive features while supporting the development of this open-source project.

👉 **[Upgrade to Pro at keyviz.org/pro](https://keyviz.org/pro)**

</br>

---

  Built with 🦀 and ❤️ using <a href="https://v2.tauri.app/">Tauri</a>.
