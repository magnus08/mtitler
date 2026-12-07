# mtitler

Mark your Chrome windows in Hyprland by giving each Chrome profile a title prefix. For example, set work to `💼` and private to `🏡`. The active tab supplies the rest of the window title. A work incognito window can then read `💼 🕶️ Inbox – Google Chrome`.

## Install and configure

1. In your work Chrome profile, open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select this `mtitler` folder, which contains `manifest.json`.
3. Open **mtitler → Details → Extension options**, enter your work icon, and save. Repeat in your private Chrome profile with its own icon. Both profiles can load the same folder. Settings are local to each profile on each laptop.
4. If you want incognito markers, turn on **Allow in Incognito** in the extension details for that profile. The extra icon follows the profile icon. Leave either setting blank to omit it.
5. Open a web page or refresh an existing tab. Future settings changes apply to loaded web pages immediately. To inspect what Hyprland sees, run `hyprctl -j clients | jq -r '.[].title'`.

## How it works

Chrome derives an unnamed window's title from its active tab. The extension adds the markers to the top-level HTML page title and reapplies them when the site changes that title. They also appear in Chrome's tab strip and are readable by the website, including the incognito marker. Only the two settings are saved by the extension.

The extension runs on HTTP and HTTPS pages. For local HTML files, enable **Allow access to file URLs** in the extension details. Chrome protects built-in pages such as New Tab and Settings, the Chrome Web Store, and its built-in PDF viewer. Those tabs keep their usual titles. If you used Chrome's **Name window** command, clear the custom window name to let the active tab supply the window title again.
