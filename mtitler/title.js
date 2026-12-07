(() => {
  if (document.contentType !== "text/html") return;

  const incognito = chrome.extension.inIncognitoContext;
  let settings;
  let pageTitle = document.title;
  let lastWritten;
  let lastPrefix = "";
  let root, head, title;
  let updateTimer;
  const observer = new MutationObserver(() => {
    // Let the page finish its own title mutations before writing ours.
    if (updateTimer === undefined) updateTimer = setTimeout(updateTitle, 0);
  });

  function watchTitle() {
    const currentTitle = document.head?.querySelector("title");
    if (root === document.documentElement && head === document.head && title === currentTitle) return;

    // Sites can replace any part of the title path. Ignore mutations in the page body.
    observer.disconnect();
    root = document.documentElement;
    head = document.head;
    title = currentTitle;
    for (const node of [document, root, head]) {
      if (node) observer.observe(node, { childList: true });
    }
    if (title) observer.observe(title, { childList: true, characterData: true, subtree: true });
  }

  function updateTitle() {
    clearTimeout(updateTimer);
    updateTimer = undefined;
    if (!chrome.runtime?.id) {
      observer.disconnect();
      if (document.title === lastWritten) document.title = pageTitle;
      return;
    }
    watchTitle();
    if (!head) return;

    const current = document.title;
    if (current !== lastWritten) {
      // Some apps append to the existing document.title, including our marker.
      pageTitle = lastPrefix && current.startsWith(lastPrefix)
        ? current.slice(lastPrefix.length)
        : current;
    }

    const icons = [settings.profileIcon];
    if (incognito) icons.push(settings.incognitoIcon);
    const marker = icons.filter(Boolean).join(" ");
    const prefix = marker ? marker + " " : "";
    const addPrefix = prefix && !pageTitle.startsWith(prefix);
    const display = addPrefix ? prefix + (pageTitle || location.hostname || location.pathname) : pageTitle;
    if (current !== display) document.title = display;
    lastWritten = display;
    lastPrefix = addPrefix ? prefix : "";
    // Setting document.title may have created the first <title> in this head.
    watchTitle();
  }

  const ready = chrome.storage.local.get(defaultMarkers).then((stored) => {
    settings = stored;
    updateTitle();
  });
  chrome.storage.local.onChanged.addListener(async (changes) => {
    await ready;
    for (const key of Object.keys(defaultMarkers)) {
      if (key in changes) settings[key] = changes[key].newValue ?? defaultMarkers[key];
    }
    updateTitle();
  });
})();
