interface LimitsResponse {
	activeSessions: Array<{
		id: string;
	}>;
	maxConcurrentSessions: number;
	allowedBrowserAcquisitions: number;
	timeUntilNextAllowedBrowserAcquisition: number;
}

export interface BrowserStatus {
	doId: string; // Durable Object ID managing this browser
	browserInfo: {
		isProcessing: boolean;
		browserSessionId?: string;
		status: "connected" | "free" | "not_initialized";
		browserCloseInSecondsBy?: number;
	};
	sessionInfo?: {
		idleTimeInSeconds?: number; // Time since last activity
		isConnected: boolean;
		startTime: number;
		startTimeReadable: string; // Human readable time
		connectionId: string | undefined;
		connectionStartTime?: number;
		connectionStartTimeReadable?: string; // Human readable time
	};
	activeLimits?: LimitsResponse;
}

export type ObjStatusResponse = BrowserStatus & {
	name: string;
	currentTime: string;
};
