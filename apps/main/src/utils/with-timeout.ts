export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  errorMsg = 'Operation timed out',
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMsg)), ms),
    ),
  ]);
}
