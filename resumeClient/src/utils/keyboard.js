// Enter sends, Shift+Enter adds a line. On touch keyboards Enter always adds a line,
// and Enter that only confirms an IME suggestion (Hindi, Japanese etc.) must not send.
export const isSendKey = (e) =>
  e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && !window.matchMedia('(pointer: coarse)').matches
