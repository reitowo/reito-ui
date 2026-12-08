/** Some IMEs report the candidate-confirmation key as 229 after compositionend. */
export function isComposingKey(event: Pick<KeyboardEvent, 'isComposing' | 'keyCode'>) {
  return event.isComposing || event.keyCode === 229;
}
