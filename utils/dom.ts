export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;

  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") {
    return true;
  }

  const contentEditable = target.getAttribute("contenteditable");
  const contentEditableProp = target.contentEditable?.toLowerCase();

  if (contentEditableProp === "true") {
    return true;
  }

  if (contentEditableProp === "false") {
    return false;
  }

  if (contentEditable === "" || contentEditable?.toLowerCase() === "true") {
    return true;
  }

  if (contentEditable?.toLowerCase() === "false") {
    return false;
  }

  return Boolean(target.isContentEditable);
}
