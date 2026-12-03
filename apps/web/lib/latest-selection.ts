/** A newer selection (or a dismissal) makes previous async results stale. */
export function createLatestSelection() {
  let version = 0
  return {
    start() {
      const selection = ++version
      return () => selection === version
    },
    cancel() { version++ },
  }
}
