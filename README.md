# Giffy for Stash

English · [Français](fr/README.md)

Open **GIFs** to browse GIF images and WebM clips without an audio track. Hover to preview a card or pick several animations to play on repeat. Your files can stay where they are.

[Install](#install-and-update) · [Walkthrough](#loop-three-gifs) · [Settings](#settings) · [Troubleshooting](#troubleshooting)

![Three checked cards in the gallery with the Selection (3) button active](assets/gallery.png)

*Three GIFs selected from twelve GIFs and one WebM. The synthetic previews are blurred only in these screenshots.*

## Install and update

1. Under **Settings → Plugins → Available Plugins**, add **NewLouwa** once with the local path `newlouwa`. If you already have this source, skip to step 2.

   ```text
   https://newlouwa.github.io/Stash-Plugins/index.yml
   ```

2. Select **Giffy**, click **Install**, refresh the browser and open **GIFs**.
3. Under **Installed Plugins**, click **Check for updates**, select **Giffy**, click **Update** and refresh the page.

Giffy requires no additional runtime or service. English is the default. In **GIFs**, choose **Language → Français** to switch to French. Your browser saves this choice.

<details>
<summary>Manual ZIP fallback</summary>

Download the [Giffy 1.0.0-rc.3 ZIP](https://github.com/NewLouwa/Giffy/releases/download/v1.0.0-rc.3/giffy-1.0.0-rc.3.zip) and extract it into the `giffy` subfolder of your Stash plugins directory. Reload plugins and refresh the browser. Before switching to the catalog, back up and remove the manual copy to avoid duplicate installations.

</details>

## Loop three GIFs

1. Open **GIFs → Select** and check three cards. You can switch pages without losing your picks.
2. Click **Selection (3)**. **Play all** would include the other cards too.
3. In **Settings**, choose **Plays → 2 plays**. Press **F** for fullscreen.

![Slideshow paused on item two of three with Plays set to 2 plays](assets/slideshow.png)

*The counter shows your position in the selection. Resume starts advancing through the list again.*

## Settings

| Goal | Control |
| --- | --- |
| Give every card equal time | **Plays → Fixed duration**, 3 to 30 seconds, default 5 |
| Slow down or speed up an animation | **Speed**, 0.25× to 3× |
| Change the sequence | **Order → Normal**, **Reverse** or **Shuffle** |
| Keep small GIFs at their original size | **Display → Original size** |

**← / →** changes cards. **Space** pauses advancement while the animation keeps playing. **Escape** exits fullscreen or closes the slideshow. This browser remembers your settings. Selections are temporary.

## What appears in GIFs

Stash identifies GIFs by codec even if the filename ends in JPG. Giffy shows single-file items. WebM clips need a video track and no audio track. A silent audio track still keeps a clip in **Scenes**.

Giffy filters native browser lists using `FindScenes`. WebM scenes remain accessible by direct link. Other clients, previously cached lists and lookups by ID are unaffected.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Missing category | Enable Giffy in Installed Plugins, reload the browser and check for duplicate copies. |
| Recent addition missing | Click **Refresh**. Pages contain up to 48 cards and refresh every 90 seconds while visible. Only IDs and counts are reused for up to 24 hours. |
| Speed or repeat controls ignored | Static GIFs and browsers without `ImageDecoder` fall back to native playback for a fixed duration. |
| A WebM still appears in Scenes | Check its tracks and other plugins that change `fetch`. Subpath installs need compatible Stash routing and a same-origin base URL. |

## GIF folder

This optional setting is local to your browser. Enter the absolute path of an existing folder indexed by Stash. **Save** records the path only. **Preview** lists GIFs from all pages before confirmation. Giffy skips WebM files, archives, known filename collisions and files already in the destination. Check the destination for unindexed files, which the preview cannot detect.

After explicit confirmation, Giffy checks the list again and uses Stash’s `moveFiles` operation. Moving files changes their paths in other applications. If an error occurs, check the destination before retrying. Giffy does not trigger a scan.

## Uninstall

Use **Settings → Plugins → Installed Plugins** to update or uninstall a catalog installation. For a manual installation, replace or remove only the Giffy plugin folder and reload plugins. Avoid duplicate installations. Refresh the browser to remove the scene filter. Uninstalling does not undo file moves. Browser preferences remain under keys starting with `giffy.v3.`.

## Compatibility and verification

Version 1.0.0-rc.3 was tested on Stash 0.32.1 in Edge on Windows at widths of 390 and 1,600 pixels, with and without Ember 0.9.1.

Tested on **Stash 0.32.1** in Docker with Chromium. The package manager installed 0.4.1, upgraded to 1.0.0-rc.2 and uninstalled Giffy using an isolated copy of the catalog. The UI check covered both languages, selection and slideshow settings. Other Stash versions and native mobile browsers remain unverified.

For development tests only, run `node --test test.cjs` with Node.js 22 or later.

[Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)
