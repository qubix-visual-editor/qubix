/**
 * Determines whether the platform is Mac.
 */
export function isMacPlatform(): boolean {
  return navigator.platform.toUpperCase().indexOf("MAC") >= 0;
}

/**
 * Determines whether Ctrl (Windows/Linux) or Cmd (Mac) is pressed.
 */
export function getCtrlOrCmd(event: KeyboardEvent | MouseEvent): boolean {
  const isMac = isMacPlatform();

  return isMac ? event.metaKey : event.ctrlKey;
}
