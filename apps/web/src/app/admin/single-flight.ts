/** Prevent overlapping mutations within one Admin session. */
export function createSingleFlight(onBusyChange: (busy: boolean) => void) {
  let busy = false;
  return {
    isBusy: () => busy,
    async run(operation: () => Promise<unknown>): Promise<boolean> {
      if (busy) return false;
      busy = true;
      onBusyChange(true);
      try {
        await operation();
        return true;
      } finally {
        busy = false;
        onBusyChange(false);
      }
    },
  };
}
