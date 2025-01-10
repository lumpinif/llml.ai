import type { BrowserStatus as ObjStatusResponse } from '@/types/crawler';
import useSWR, { preload } from 'swr';

// fetcher with error handling
const fetcher = async (url: string): Promise<ObjStatusResponse[]> => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch browser status');
  }
  return res.json();
};

// Preload the status data
preload('/api/llml/status', fetcher);

export function BrowserStatus() {
  const { data: browserStatus, error: statusError } = useSWR<
    ObjStatusResponse[]
  >('/api/llml/status', fetcher, {
    // refreshInterval: 5000, // Poll every 5 seconds
    // revalidateOnFocus: true,
    dedupingInterval: 2000, // Dedupe requests within 2s window
    keepPreviousData: true, // Keep showing old data while fetching
    // revalidateIfStale: false, // Don't revalidate stale data immediately
    revalidateOnReconnect: true, // Revalidate when browser regains connection
  });

  const isLoading = !browserStatus && !statusError;
  const availableBrowsers = browserStatus?.filter(
    (browser) => !browser.browserInfo.isProcessing,
  );

  return (
    <div className="mb-4 rounded-lg bg-muted/50 p-4">
      <h2 className="mb-2 font-medium text-sm">Browser Status</h2>
      {isLoading && (
        <p className="text-muted-foreground text-sm">
          Loading browser status...
        </p>
      )}
      {statusError && (
        <p className="text-destructive text-sm">
          Failed to load browser status
        </p>
      )}
      {browserStatus && (
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Available Browsers: {availableBrowsers?.length ?? 0}/
            {browserStatus.length}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {browserStatus.map((browser) => (
              <BrowserStatusCard key={browser.doId} browser={browser} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function BrowserStatusCard({ browser }: { browser: ObjStatusResponse }) {
  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex items-center justify-between gap-x-2">
        <div className="flex items-center gap-2">
          <div
            className={`size-2 rounded-full ${
              browser.browserInfo.isProcessing
                ? 'bg-yellow-500'
                : browser.browserInfo.status === 'connected'
                  ? 'bg-green-500'
                  : browser.browserInfo.status === 'free'
                    ? 'bg-green-500'
                    : browser.browserInfo.status === 'not_initialized'
                      ? 'bg-green-500'
                      : 'bg-red-500'
            }`}
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              {/* <h3 className="font-medium text-sm">{browser.name}</h3> */}
              <span className="text-muted-foreground text-xs">
                {!browser.browserInfo.isProcessing &&
                browser.browserInfo.status === 'not_initialized'
                  ? 'Ready for use'
                  : browser.browserInfo.status}
              </span>
            </div>
            <div className="text-muted-foreground text-xs">
              {/* {new Date(browser.browserInfo.activeLimits).toLocaleTimeString()} */}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        {browser.browserInfo.isProcessing &&
          browser.browserInfo.browserSessionId && (
            <p className="text-muted-foreground">
              Session: {browser.browserInfo.browserSessionId}
            </p>
          )}

        {browser.sessionInfo && (
          <div className="space-y-1">
            {browser.sessionInfo.isConnected && (
              <p className="text-muted-foreground">
                Started since: {browser.sessionInfo.startTimeReadable}
              </p>
            )}
            {browser.sessionInfo.idleTimeInSeconds !== undefined && (
              <p className="text-muted-foreground">
                Idle for: {browser.sessionInfo.idleTimeInSeconds}s
              </p>
            )}
            {browser.sessionInfo.connectionId && (
              <p className="text-muted-foreground">
                Connection: {browser.sessionInfo.connectionId}
              </p>
            )}
          </div>
        )}

        {browser.browserInfo.browserCloseInSecondsBy && (
          <p className="text-muted-foreground">
            Closing in: {browser.browserInfo.browserCloseInSecondsBy}s
          </p>
        )}
      </div>
    </div>
  );
}
