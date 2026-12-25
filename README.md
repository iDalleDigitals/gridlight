# GridLight

Projection mapping in a single web page. Place several warped grids where a projector shines, and put an image, a looping video or a live browser tab (such as YouTube) on each one. You set things up on your computer; a separate window on the projector shows the result live.

No install and no server: it is one file, `index.html`, for Chrome or Edge.

![The editor with three grids: two faces of a box and a curved banner](docs/editor.png)

*The editor. Grids 1 and 2 cover two faces of a box; grid 3 is bent into a curved banner.*

![What the projector shows](docs/projector.png)

*The projector window, with grid lines hidden.*

## Setup

1. Connect the projector and press `Win+P` → **Extend**.
2. Open `index.html` in Chrome or Edge (double-click it). This is the **editor**.
3. Click **Open projector window**, drag that window onto the projector, and click it once to go fullscreen.
4. Work in the editor; the projector follows as you drag.

## Try it with the examples

The `examples` folder has files to start with:

- `test-pattern.png`: a calibration pattern with labelled corners, a grid and circles. Put it on a grid while lining it up: the corner labels show which way round it is, and circles that look round mean the perspective is right.
- `example-loop.webm`: a 4-second looping video.
- `example-banner.png`: a wide banner, for a curved grid.

Drop a file from Explorer onto a grid, or use **Choose File**.

## Editor

<img src="docs/panel.png" alt="The editor panel" align="right" width="230">

| Control | What it does |
|---|---|
| **Add grid** | Adds a grid in the middle of the picture |
| Square handles | Corners. With **Corners reshape whole grid** on, the grid follows in perspective; off, only that corner moves |
| Round dots | Bend the grid locally, for curved or folded surfaces |
| Drag inside a grid | Moves the whole grid |
| Arrow keys | Nudge the selected point 1 projector pixel (Shift: 10) |
| **Columns / Rows** | Grid density, 1–12; the current shape is kept |
| **Choose File** or drop a file on a grid | Image or video (MP4 H.264, WebM, JPG, PNG). Videos loop, muted |
| **Use a browser tab** | Shows a live tab, such as YouTube, on the grid |
| **Crop %** | Cuts off the left, top, right and bottom of the picture |
| **Rotate picture** | Turns the whole output, −180° to 180°, for a projector mounted at an angle |
| **Grid lines on projector** (H) | Shows or hides the lines on the wall; hide them when you are done |
| **Undo** (Ctrl+Z) | Undoes any change, including deleting a grid |

<br clear="right">

![Close-up of a selected grid's handles](docs/handles.png)

*Square handles are the corners; round dots bend the grid. The pink handle is the selected point, which the arrow keys nudge.*

The grey area in the editor is outside the projector's reach. With **Rotate picture** set, that area tilts to show where the turned projector can still reach:

![The editor with the picture rotated by 20 degrees](docs/rotation.png)

Everything is saved in the browser and comes back when you reopen the page. Clearing the browser's site data, or moving or renaming `index.html`, loses the setup.

## Showing a YouTube video (or any tab)

1. Open the video in another tab of the same browser.
2. Select a grid, click **Use a browser tab**, and pick that tab from the **Chrome Tab** list.
3. In the YouTube tab, press **F**: while the tab is shared, fullscreen fills only the tab.
4. Use **Crop %** to cut away anything left around the video.

Keep the editor and the YouTube tab open while projecting. Sound plays from the YouTube tab. After a reload or restart, pick the tab again. The browser shows a "sharing this tab" bar on the PC; a page cannot hide it, and it is not part of the projected picture.

For your own YouTube videos, downloading the MP4 from YouTube Studio and adding it as a file gives the best quality, with no ads.

## Lining up a grid

1. Put `examples/test-pattern.png` on the grid and leave **Grid lines on projector** on.
2. With **Corners reshape whole grid** on, drag the four corners onto the corners of the surface.
3. For a curved or uneven surface, raise **Columns** and **Rows** and drag the dots. Turn **Corners reshape whole grid** off to fine-tune a corner without moving the rest.
4. Nudge points with the arrow keys for pixel accuracy, watching the wall.
5. Swap in your real image or video, then press **H** to hide the lines.

## How it works

Each grid is a perspective transform (its four corners) combined with a bendable mesh, drawn with WebGL. The editor stores the layout in `localStorage` and the media files in IndexedDB; the projector window follows through storage events. A shared tab is read by the editor and its frames are passed to the projector window with `postMessage`.

Maths self-checks run on every page load and report in the browser console.

## License

[MIT](LICENSE)
