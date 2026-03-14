export interface EndpointConfig {
    price: string; // e.g., "$0.01"
    description: string;
    mimeType?: string;
}

export interface X402MiddlewareConfig {
    facilitator: string;
    paywall?: boolean;
    network?: string;
    payTo?: string;
    appName?: string;
    testnet?: boolean;
    endpoints?: Record<string, EndpointConfig>;
}
