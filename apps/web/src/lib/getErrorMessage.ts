/**
 * Extracts a human-readable string from unknown runtime, HTTP, or Axios errors.
 * Guarantees a string return value so error payloads like `{ code, message }`
 * are never rendered directly as React children.
 */
export function getErrorMessage(
    error: unknown,
    fallback = "Something went wrong. Please try again."
): string {
    if (typeof error === "string") {
        const trimmed = error.trim();
        return trimmed || fallback;
    }

    if (error instanceof Error) {
        return error.message.trim() || fallback;
    }

    if (error && typeof error === "object") {
        const record = error as Record<string, unknown>;

        // Axios-style response payload: err.response.data
        if (record.response && typeof record.response === "object") {
            const response = record.response as Record<string, unknown>;
            if (response.data !== undefined) {
                const nested = extractFromPayload(response.data);
                if (nested) return nested;
            }
        }

        const direct = extractFromPayload(record);
        if (direct) return direct;
    }

    return fallback;
}

function extractFromPayload(payload: unknown): string | null {
    if (typeof payload === "string") {
        const trimmed = payload.trim();
        return trimmed || null;
    }

    if (!payload || typeof payload !== "object") {
        return null;
    }

    const record = payload as Record<string, unknown>;

    if (typeof record.error === "string" && record.error.trim()) {
        return record.error.trim();
    }

    if (record.error && typeof record.error === "object") {
        const nested = extractFromPayload(record.error);
        if (nested) return nested;
    }

    if (typeof record.message === "string" && record.message.trim()) {
        return record.message.trim();
    }

    if (typeof record.statusText === "string" && record.statusText.trim()) {
        return record.statusText.trim();
    }

    return null;
}
