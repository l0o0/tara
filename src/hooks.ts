import { BasicExampleFactory } from "./modules/examples";
import { UI } from "./modules/ui";
import { config } from "../package.json";
import { initLocale } from "./utils/locale";
import { registerPrefsScripts, initPrefs } from "./modules/preferenceScript";

async function onStartup() {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);
  initLocale();
  initPrefs();

  BasicExampleFactory.registerPrefs();

  for (const win of Zotero.getMainWindows()) await onMainWindowLoad(win);
}

async function onMainWindowLoad(win: Window): Promise<void> {
  // The initial window may arrive before startup has initialized localization.
  // onStartup registers all existing windows after Zotero is ready.
  if (addon.data.locale) UI.registerToolsMenu(win);
}

async function onMainWindowUnload(win: Window): Promise<void> {
  UI.unregisterToolsMenu(win);
}

function onShutdown(): void {
  UI.shutdown();
  // Remove addon object
  addon.data.alive = false;
  delete (Zotero as typeof Zotero & Record<string, unknown>)[
    config.addonInstance
  ];
}

/**
 * This function is just an example of dispatcher for Notify events.
 * Any operations should be placed in a function to keep this funcion clear.
 */

/**
 * This function is just an example of dispatcher for Preference UI events.
 * Any operations should be placed in a function to keep this funcion clear.
 * @param type event type
 * @param data event data
 */
async function onPrefsEvent(type: string, data: { [key: string]: any }) {
  switch (type) {
    case "load":
      registerPrefsScripts(data.window);
      break;
    default:
      return;
  }
}

export default {
  onStartup,
  onShutdown,
  onMainWindowLoad,
  onMainWindowUnload,
  onPrefsEvent,
};
