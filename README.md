# Giffy for Stash

English · [Français](fr/README.md)

Giffy adds a **GIFs** category for GIF images and WebM videos without an audio track. It targets Stash 0.32.1.

[Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

![Giffy showing synthetic animations in Stash](assets/gallery.png)

*Synthetic media are blurred for this demonstration only.*

## Install and update

1. Under **Settings → Plugins → Available Plugins**, add **NewLouwa** once with the local path `newlouwa`. If you already have this source, skip to step 2.

   ```text
   https://newlouwa.github.io/Stash-Plugins/index.yml
   ```

2. Select **Giffy**, click **Install**, refresh the browser and open **GIFs**.
3. Under **Installed Plugins**, click **Check for updates**, select **Giffy**, click **Update** and refresh the page.

Giffy requires no additional runtime or service.

<details>
<summary>Manual ZIP fallback</summary>

Download the [Giffy 1.0.0-rc.2 ZIP](https://newlouwa.github.io/Stash-Plugins/packages/giffy-1.0.0-rc.2.zip) and extract it into the `giffy` subfolder of your Stash plugins directory. Reload plugins and refresh the browser. Before switching to the catalog, back up and remove the manual copy to avoid duplicate installations.

</details>

## Language

Giffy defaults to English. In **GIFs**, choose **Language → Français** to switch immediately. To switch back, choose **Langue → English**. This preference is saved per browser when local storage is available. It does not change Stash or other plugins.

## Gallery

The gallery shows single-file items. Stash identifies GIFs by codec, including files with a misleading JPG extension. Silent WebM clips appear first. Hover over a card or focus it with the keyboard for 120 ms to preview it.

Stash filters and paginates results on the server. Each page shows up to 48 cards. Giffy reuses page IDs and counts from browser storage for up to 24 hours. It does not store original media. The visible page refreshes on opening, when returning to the tab and every 90 seconds. Choose **Refresh** to update it manually.

## Slideshow

**Slideshow** starts at the current page in normal order and continues across page boundaries. Playback wraps around after the last item. Use **Slideshow settings** to choose a fixed duration (5 seconds by default, adjustable from 3 to 30 seconds) or a number of plays per item. You can also adjust playback speed, order and display size. Settings persist in this browser.

Use the arrow keys to navigate, Space to pause or resume advancement while the animation continues, F for fullscreen and Escape to exit. **Fit to screen** preserves the aspect ratio. **Original size** also prevents upscaling. Automatic playback skips unavailable media.

Use **Select** to pick cards across multiple pages or **Add page** to include the entire page. **Selection** plays only those items. Selection order is the default. Reverse starts at the last item and Shuffle randomizes the list. Selections are temporary.

GIF playback at custom speeds or with repeat counts requires `ImageDecoder`. Static GIFs and unsupported decoders fall back to native playback at normal speed for the configured duration.

## GIF folder

This optional setting is local to your browser. Enter the absolute path of an existing folder indexed by Stash. **Save** records the path only. **Preview** lists GIFs from all pages before confirmation. Giffy skips WebM files, archives, known filename collisions and files already in the destination. Check the destination for unindexed files, which the preview cannot detect.

After explicit confirmation, Giffy checks the list again and uses Stash’s `moveFiles` operation. Moving files changes their paths in other applications. If an error occurs, check the destination before retrying. Giffy does not trigger a scan.

## WebM

Giffy filters the browser’s native `FindScenes` JSON requests to `/graphql` before pagination. It excludes single-file scenes with a .webm suffix, a video codec and an empty audio codec. A silent audio track still counts as audio. Multi-file scenes remain visible in Videos.

Clicking a WebM opens its Stash player. The scene remains in the database. Direct ID lookups, other GraphQL operations, external clients and cached lists are unaffected. Reload the page after installing or disabling Giffy. The filter relies on the request format used by Stash 0.32.1.

![Slideshow controls and synthetic media](assets/slideshow.png)

## Updates and removal

Use **Settings → Plugins → Installed Plugins** to update or uninstall a catalog installation. For a manual installation, replace or remove only the Giffy plugin folder and reload plugins. Avoid duplicate installations. Refresh the browser to remove the scene filter. Uninstalling does not undo file moves. Browser preferences remain under keys starting with `giffy.v3.`.

If the icon is missing, check that Giffy is enabled and reload the page. If the source appears stale, refresh the index and check the server cache. Subpath installations need a same-origin base URL and compatible Stash routing. Other plugins that change fetch or FindScenes may affect the video filter.

## Tests

Run `node --test test.cjs` with Node.js 22 or later. The tests use synthetic files and mocked network responses without contacting a server.
