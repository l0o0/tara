import { config } from "../../package.json";
import { getString } from "../utils/locale";
import {
  createBackupAsAttachment,
  exportBackup,
  importFromBackup,
  restoreFromBackup,
} from "./backup";
import { delay } from "../utils/wait";

const menuID = `${config.addonRef}-tools-menu`;
const iconbase = `chrome://${config.addonRef}/content/icons`;

const commands = [
  { id: "create", action: createBackupAsAttachment },
  { id: "export", action: exportBackup },
  { id: "import", action: importFromBackup },
  { id: "restore", action: restoreFromBackup },
] as const;

export class UI {
  private static nativeMenuID: string | undefined;

  static registerToolsMenu(win: Window) {
    // Zotero 9+ manages menubar entries itself. Register once per plugin, not
    // once per window, and let Zotero render them when the Tools menu opens.
    win.MozXULElement.insertFTLIfNeeded(`${config.addonRef}-addon.ftl`);
    if (typeof Zotero.MenuManager?.registerMenu === "function") {
      if (this.nativeMenuID) return;
      const registered = Zotero.MenuManager.registerMenu({
        menuID,
        pluginID: config.addonID,
        target: "main/menubar/tools",
        menus: [
          {
            menuType: "submenu",
            l10nID: `${config.addonRef}-tools-menu-label`,
            icon: `${iconbase}/tara_icon.png`,
            menus: commands.map(({ id, action }) => ({
              menuType: "menuitem",
              l10nID: `${config.addonRef}-tools-menu-${id}`,
              icon: `${iconbase}/${id}_icon.png`,
              onCommand: () => {
                void action().catch((error) => Zotero.logError(error));
              },
            })),
          },
        ],
      });
      if (registered) {
        this.nativeMenuID = registered;
        return;
      }
    }

    // Zotero 7/8 lack the native MenuManager. Keep the existing Tools menu
    // behavior using per-window XUL entries, with stable IDs for cleanup.
    const doc = win.document;
    const popup = doc.getElementById("menu_ToolsPopup");
    if (!popup || doc.getElementById(menuID)) return;
    const separator = ztoolkit.createXULElement(doc, "menuseparator");
    separator.id = `${menuID}-separator`;
    const menu = ztoolkit.createXULElement(doc, "menu");
    menu.id = menuID;
    menu.setAttribute("label", getString("menuitem"));
    const childPopup = ztoolkit.createXULElement(doc, "menupopup");
    for (const { id, action } of commands) {
      const item = ztoolkit.createXULElement(doc, "menuitem");
      item.id = `${menuID}-${id}`;
      item.setAttribute("label", getString(`toolbar-${id}`));
      item.addEventListener("command", () => {
        void action().catch((error) => Zotero.logError(error));
      });
      childPopup.appendChild(item);
    }
    menu.appendChild(childPopup);
    popup.append(separator, menu);
  }

  static unregisterToolsMenu(win: Window) {
    win.document.getElementById(menuID)?.remove();
    win.document.getElementById(`${menuID}-separator`)?.remove();
  }

  static shutdown() {
    if (this.nativeMenuID) {
      Zotero.MenuManager.unregisterMenu(this.nativeMenuID);
      this.nativeMenuID = undefined;
    }
    for (const win of Zotero.getMainWindows()) this.unregisterToolsMenu(win);
  }
}

export default class Progress {
  public queue?: Array<string> = [];
  public totalTasks?: number;
  public progressWindow?: Window;
  public selectionWindow?: Window;
  private tickIcon: string;
  private crossIcon: string;

  constructor() {
    this.tickIcon = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
		<path fill="#4CAF50" d="m10.6 13.8l-2.15-2.15q-.275-.275-.7-.275t-.7.275t-.275.7t.275.7L9.9 15.9q.3.3.7.3t.7-.3l5.65-5.65q.275-.275.275-.7t-.275-.7t-.7-.275t-.7.275zM12 22q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m0-8" />
</svg>`;
    this.crossIcon = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
		<path fill="#F44336" d="M12 17q.425 0 .713-.288T13 16t-.288-.712T12 15t-.712.288T11 16t.288.713T12 17m0-4q.425 0 .713-.288T13 12V8q0-.425-.288-.712T12 7t-.712.288T11 8v4q0 .425.288.713T12 13m0 9q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m0-8" />
	</svg>`;
  }

  getProgress(progress: number, total: number): string {
    return ((1 - progress / total) * 100).toString();
  }

  async openWindow(html: string, chromeargs: string, io: any): Promise<Window> {
    ztoolkit.log(`open window ${io.header || "默认"}`);
    const win = Services.wm.getMostRecentWindow("navigator:browser");

    if (win) {
      return (win as unknown as Window).openDialog(
        html,
        "",
        chromeargs,
        io,
      ) as Window;
    } else {
      return Services.ww.openWindow(
        null as unknown as mozIDOMWindowProxy,
        html,
        "",
        chromeargs,
        io,
      ) as unknown as Window;
    }
  }

  async openProgressWindow(io: any) {
    const win = await this.openWindow(
      "chrome://tara/content/progress.html",
      "chrome,close=yes,resizable=no,dependent,dialog,centerscreen,height=310,width=380",
      io,
    );
    this.progressWindow = win;
    // A newly opened Zotero 11 window initially reports readyState=complete
    // for about:blank. Wait for the actual progress document and its nodes.
    const deadline = Date.now() + 10000;
    while (!win.closed && Date.now() < deadline) {
      const doc = win.document;
      if (
        doc.readyState === "complete" &&
        doc.getElementById("listbox") &&
        doc.getElementById("progress") &&
        doc.getElementById("button1")
      ) {
        const clear = () => {
          if (this.progressWindow === win) {
            this.progressWindow = undefined;
            this.queue = [];
          }
        };
        win.addEventListener("unload", clear, { once: true });
        return;
      }
      await delay(25);
    }
    if (this.progressWindow === win) this.progressWindow = undefined;
    if (!win.closed) win.close();
    throw new Error("Tara progress window did not load");
  }

  updateProgressWindow(row: string, status: boolean): void {
    if (!this.progressWindow) return;
    const doc = this.progressWindow.document;
    const ele = doc.createElement("li");
    ele.setAttribute("id", row);
    let innerHTML: string;
    if (status) {
      innerHTML = `${this.tickIcon} ${row}`;
      const value = `${(1 - this.queue!.length / this.totalTasks!) * 100}`;
      ztoolkit.log(
        `Progress ${value}, ${this.queue!.length} / ${this.totalTasks!}`,
      );
      doc.querySelector("#progress")!.setAttribute("value", value);
    } else {
      innerHTML = `${this.crossIcon} ${row}`;
    }
    ele.innerHTML = innerHTML;
    doc.querySelector("#listbox")!.appendChild(ele);
  }

  completeProgressWindow(
    status: boolean,
    headerMsg: string,
    footerMsg: string = "",
    bodyMsg: string = "",
  ) {
    if (!this.progressWindow) return;
    const doc = this.progressWindow.document;
    if (!status) doc.querySelector("#box")!.className = "blink_box";
    doc.querySelector("#progress")!.setAttribute("value", "100");
    doc.querySelector("#button1")!.textContent = "OK";
    doc.querySelector("#msg")!.innerHTML = footerMsg;
    doc.querySelector("#status")!.textContent = headerMsg;
    if (bodyMsg != "") {
      const p = doc.createElement("p");
      p.textContent = bodyMsg;
      const listbox = doc.getElementById("listbox") as HTMLElement;
      listbox.parentNode!.insertBefore(p, listbox.nextSibling);
    }
  }

  async openSelectWindow(io: any) {
    ztoolkit.log("** Tara open select window ");
    this.selectionWindow = await this.openWindow(
      "chrome://tara/content/select.html",
      "chrome,close=yes,resizable=yes,dependent,dialog,centerscreen,height=330,width=410",
      io,
    );
  }
}
