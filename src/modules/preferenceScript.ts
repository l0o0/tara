import { FilePickerHelper } from "zotero-plugin-toolkit";
import { getString } from "../utils/locale";
import {
  createBackupAsAttachment,
  exportBackup,
  importFromBackup,
  restoreFromBackup,
} from "./backup";
import { setPref, getPref } from "../utils/prefs";

// Init complex preference value
export function initPrefs() {
  if (!getPref("exportDir"))
    setPref(
      "exportDir",
      PathUtils.join(Zotero.Prefs.get("dataDir") as string, "Tara"),
    );
}

export async function registerPrefsScripts(_window: Window) {
  // This function is called when the prefs window is opened
  // See addon/chrome/content/preferences.xul onpaneload
  if (!addon.data.prefs) {
    addon.data.prefs = {
      window: _window,
    };
  } else {
    addon.data.prefs.window = _window;
  }
  // updatePrefsUI();
  bindPrefEvents();
}

// async function updatePrefsUI() {
//   // You can initialize some UI elements on prefs window
//   // with addon.data.prefs.window.document
//   // Or bind some events to the elements
//   const renderLock = ztoolkit.getGlobal("Zotero").Promise.defer();
//   if (addon.data.prefs?.window == undefined) return;

//   await renderLock.promise;
//   ztoolkit.log("Preference table rendered!");
// }

const boundButtons = new WeakSet<Element>();

function bindPrefEvents() {
  const win = addon.data.prefs!.window;
  const bind = (id: string, action: () => Promise<void>) => {
    const button = win.document.getElementById(id);
    if (!button || boundButtons.has(button)) return;
    boundButtons.add(button);
    button.addEventListener("command", () => {
      void action().catch((error) => Zotero.logError(error));
    });
  };
  bind("tara-create-button", createBackupAsAttachment);
  bind("tara-export-button", exportBackup);
  bind("tara-import-button", importFromBackup);
  bind("tara-restore-button", restoreFromBackup);
  bind("tara-choose-folder-button", async () => {
    const f = await new FilePickerHelper(
      getString("choose-exportDir"),
      "folder",
      undefined,
      undefined,
      win,
    ).open();
    if (f) setPref("exportDir", f);
  });
}
