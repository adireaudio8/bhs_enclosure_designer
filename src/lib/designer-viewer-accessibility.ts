/**
 * The shared viewer exposes onPopout but owns its toolbar markup. Keep the
 * storefront-only semantics here so the calculator and vendored engine stay
 * at the same revision. These names follow the engine's displayed labels and
 * its active-button class; check them when updating the shared engine.
 */
const POP_OUT_LABEL = '\u26F6';
const ACTIVE_CLASS = 'bg-[#3498DB]';

function viewerToolbar(shell: HTMLElement) {
  return shell.querySelector(':scope > div > div:first-child');
}

export function focusDesignerPreviewToggle(shell: HTMLElement | null) {
  if (!shell) return;
  const button = Array.from(viewerToolbar(shell)?.querySelectorAll('button') ?? [])
    .find((control) => control.textContent?.trim() === POP_OUT_LABEL);
  button?.focus();
}

function syncViewerControls(shell: HTMLElement, expanded: boolean) {
  for (const button of viewerToolbar(shell)?.querySelectorAll('button') ?? []) {
    const label = button.textContent?.trim();
    const active = button.classList.contains(ACTIVE_CLASS);
    let accessibleName: string;
    let pressed: boolean | undefined;
    switch (label) {
      case 'Reset':
        accessibleName = 'Reset 3D preview camera';
        break;
      case 'X-Ray':
        accessibleName = 'X-Ray: Off. Show top-only X-Ray';
        pressed = false;
        break;
      case 'X-Ray: Top':
        accessibleName = 'X-Ray: Top only. Show exterior X-Ray';
        pressed = true;
        break;
      case 'X-Ray: Ext':
        accessibleName = 'X-Ray: Exterior. Turn off X-Ray';
        pressed = true;
        break;
      case 'Dims':
        accessibleName = 'Dims (dimensions): Off. Show exterior dimensions';
        pressed = false;
        break;
      case 'Dims: Ext':
        accessibleName = 'Dims: Exterior. Show all dimensions';
        pressed = true;
        break;
      case 'Dims: All':
        accessibleName = 'Dims: All. Show full dimensions';
        pressed = true;
        break;
      case 'Dims: Full':
        accessibleName = 'Dims: Full. Hide dimensions';
        pressed = true;
        break;
      case 'Parts':
        accessibleName = 'Parts view';
        pressed = active;
        break;
      case 'R/O':
        accessibleName = 'R/O (corner roundover)';
        pressed = active;
        break;
      case 'Natural':
        accessibleName = 'Natural finish. Show stained finish';
        pressed = false;
        break;
      case 'Stained':
        accessibleName = 'Stained finish. Show natural finish';
        pressed = true;
        break;
      case 'Sub':
        accessibleName = 'Sub (subwoofer preview)';
        pressed = true;
        break;
      case 'Sub: Off':
        accessibleName = 'Sub: Off (subwoofer preview)';
        pressed = false;
        break;
      case POP_OUT_LABEL:
        accessibleName = expanded ? 'Restore 3D preview' : 'Expand 3D preview';
        button.setAttribute('aria-expanded', String(expanded));
        button.title = expanded ? 'Restore 3D preview (Escape)' : 'Expand 3D preview';
        break;
      default:
        continue;
    }
    button.setAttribute('aria-label', accessibleName);
    if (pressed !== undefined) button.setAttribute('aria-pressed', String(pressed));
  }
}

/** The viewer loads asynchronously and updates its labels/classes when modes change. */
export function observeDesignerViewerControls(shell: HTMLElement, expanded: boolean) {
  const observer = new MutationObserver(() => syncViewerControls(shell, expanded));
  observer.observe(shell, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class'],
  });
  syncViewerControls(shell, expanded);
  return () => observer.disconnect();
}
