const API_URL = import.meta.env.VITE_API_URL;

export interface HealthResponse {
    status: string;
    service: string;
    timestamp: string;
    uptime: number;
}

export async function getHealth(
    signal?: AbortSignal,
): Promise<HealthResponse> {
    const response = await fetch(`${API_URL}/health`, {
        signal,
    });

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    return response.json();
}