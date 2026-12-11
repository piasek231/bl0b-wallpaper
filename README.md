# bl0b

### Enjoying the wallpaper? You can buy me a coffee

<a href="https://buymeacoffee.com/piasek"><img src="docs/buy-me-a-coffee.png" alt="Buy me a coffee" width="180"></a>

bl0b is an interactive wallpaper for Wallpaper Engine. Move your cursor across the violet edge to send a ripple through the surface, or play music and watch the shape pulse with the bass.

![A graphite blob with violet reflections against a dark background](preview.png)

## Installation and updates

Open a terminal in `wallpaper_engine\projects\myprojects` and clone the repository.

```powershell
git clone https://github.com/piasek231/bl0b-wallpaper.git bl0b
```

Open **bl0b** in the Wallpaper Engine editor. To update it later, run `git pull --ff-only` from `myprojects\bl0b` and reload the wallpaper.

You can also download the ZIP from GitHub and extract it so that `project.json` sits directly inside `myprojects\bl0b`. Open `index.html` in a browser to preview the animation and cursor ripples. Wallpaper Engine provides the settings panel and system audio input.

## Sync the accent with Windows and Steam

1. Make a note of your current Windows accent if you want to restore it later. Wallpaper Engine leaves that step to you.
2. In Wallpaper Engine, go to **Settings → General → Adjust Windows color** and select **Accent color**. This is a global setting and can also apply to other wallpapers.
3. In Millennium, keep the default system accent. Under **Themes → bl0b → Configure → General**, turn on **Use Windows accent**.
4. Choose **Accent color** in the wallpaper settings. The default violet is `#8858E1`. If Windows picks up the new color but Steam still shows the previous one, reload the Steam interface so the theme can read the accent from Millennium.

## Motion and audio

- **Cursor ripples** are on by default. Move your cursor across the bright edge to create a wave. **Ripple strength** controls how far the surface bends and springs back.
- **Audio recording** lets the wallpaper respond to music. Enable it for each display that uses the wallpaper independently. Bass expands the shape, and midrange frequencies brighten the reflection. **Audio sensitivity** adjusts both effects. Set it to zero for the base animation. The wallpaper uses volume levels supplied by Wallpaper Engine and does not store audio.
- If the wallpaper stays still during playback, check your default playback device and Wallpaper Engine’s pause rules. A maximized application can pause the animation.
- The base animation loops every 16 seconds and follows Wallpaper Engine’s frame limit. At 15 FPS, frames are about 67 ms apart. At 60 FPS, they are about 17 ms apart.

## Tests and credits

Run `node test.cjs` from the project directory. The tests use Node.js built-in modules. The PNG texture is embedded in `vortex.js` as a data URL so the browser can render it directly from disk. The outline, texture, and motion come from the [bl0b Steam theme](https://github.com/piasek231/bl0b/tree/6d8d71aba1683d1385f2be1eb8ced0ea34b8f49d).
