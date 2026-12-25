# GridLight

Projection mapping in a single web page. Place several warped grids where a projector shines, and put an image, a looping video or a live browser tab (such as YouTube) on each one. You set things up on your computer; a separate window on the projector shows the result live.

No install and no server: it is one file, `index.html`, for Chrome or Edge.

## Setup

1. Connect the projector and press `Win+P` → **Extend**.
2. Open `index.html` in Chrome or Edge (double-click it). This is the **editor**.
3. Click **Open projector window**, drag that window onto the projector, and click it once to go fullscreen.
4. Work in the editor; the projector follows as you drag.

## Editor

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

The grey area in the editor is outside the projector's reach.

Everything is saved in the browser and comes back when you reopen the page. Clearing the browser's site data, or moving or renaming `index.html`, loses the setup.

## Showing a YouTube video (or any tab)

1. Open the video in another tab of the same browser.
2. Select a grid, click **Use a browser tab**, and pick that tab from the **Chrome Tab** list.
3. In the YouTube tab, press **F**: while the tab is shared, fullscreen fills only the tab.
4. Use **Crop %** to cut away anything left around the video.

Keep the editor and the YouTube tab open while projecting. Sound plays from the YouTube tab. After a reload or restart, pick the tab again. The browser shows a "sharing this tab" bar on the PC; a page cannot hide it, and it is not part of the projected picture.

For your own YouTube videos, downloading the MP4 from YouTube Studio and adding it as a file gives the best quality, with no ads.

## How it works

Each grid is a perspective transform (its four corners) combined with a bendable mesh, drawn with WebGL. The editor stores the layout in `localStorage` and the media files in IndexedDB; the projector window follows through storage events. A shared tab is read by the editor and its frames are passed to the projector window with `postMessage`.

Maths self-checks run on every page load and report in the browser console.
