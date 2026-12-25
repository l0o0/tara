interface AddonManagerAPI {
  getAllAddons(): Promise<any[]>;
  getInstallForFile(file: any): Promise<any>;
  getAddonByID(id: string): Promise<any>;
}

interface ChromeUtilsCompat {
  importESModule?: (uri: string) => { AddonManager?: AddonManagerAPI };
  import?: (uri: string) => { AddonManager?: AddonManagerAPI };
}

/**
 * Load AddonManager across Zotero's module transition.
 *
 * Zotero 8 and newer expose AddonManager.sys.mjs. Zotero 7 still exposes the
 * legacy AddonManager.jsm module, so keep that as a fallback for existing
 * installations.
 */
export function getAddonManager(): AddonManagerAPI {
  const chromeUtils = ChromeUtils as unknown as ChromeUtilsCompat;

  if (typeof chromeUtils.importESModule === "function") {
    try {
      const module = chromeUtils.importESModule(
        "resource://gre/modules/AddonManager.sys.mjs",
      );
      if (module.AddonManager) return module.AddonManager;
    } catch (_error) {
      // Zotero 7 may provide importESModule without the ESM AddonManager.
    }
  }

  if (typeof chromeUtils.import === "function") {
    const module = chromeUtils.import(
      "resource://gre/modules/AddonManager.jsm",
    );
    if (module.AddonManager) return module.AddonManager;
  }

  throw new Error("Unable to load Zotero AddonManager");
}
