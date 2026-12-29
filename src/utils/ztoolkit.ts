import { BasicTool } from "zotero-plugin-toolkit";
import { config } from "../../package.json";

export function createZToolkit() {
  // Tara only uses the basic globals, logging and XUL compatibility helper.
  // Avoid instantiating unused legacy managers.
  const toolkit = new BasicTool();
  toolkit.basicOptions.log.prefix = `[${config.addonName}]`;
  toolkit.basicOptions.log.disableConsole = __env__ === "production";
  toolkit.basicOptions.api.pluginID = config.addonID;
  return toolkit;
}
