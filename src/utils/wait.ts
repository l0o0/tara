/**
 * Wait until the condition is `true` or timeout.
 * The callback is triggered if condition returns `true`.
 * @param condition
 * @param callback
 * @param interval
 * @param timeout
 */
export function waitUntil(
  condition: () => boolean,
  callback: () => void,
  interval = 100,
  timeout = 10000,
) {
  const start = Date.now();
  const intervalId = ztoolkit.getGlobal("setInterval")(() => {
    if (condition()) {
      ztoolkit.getGlobal("clearInterval")(intervalId);
      callback();
    } else if (Date.now() - start > timeout) {
      ztoolkit.getGlobal("clearInterval")(intervalId);
    }
  }, interval);
}

/**
 * Resolve after the requested number of milliseconds.
 *
 * This uses the standard timer available in the bootstrap sandbox instead of
 * Zotero.Promise.delay, whose declaration and availability differ between
 * Zotero releases.
 */
export function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Wait async until the condition is `true` or timeout.
 * @param condition
 * @param interval
 * @param timeout
 */
export function waitUtilAsync(
  condition: () => boolean,
  interval = 100,
  timeout = 10000,
) {
  return new Promise<void>((resolve, reject) => {
    const start = Date.now();
    const intervalId = ztoolkit.getGlobal("setInterval")(() => {
      if (condition()) {
        ztoolkit.getGlobal("clearInterval")(intervalId);
        resolve();
      } else if (Date.now() - start > timeout) {
        ztoolkit.getGlobal("clearInterval")(intervalId);
        reject();
      }
    }, interval);
  });
}
