export const getErrorMessage = (err: unknown): string => {
    if (err instanceof Error) return err.message;
    if (typeof err === "string") return err;
    if (typeof err === "object" && err !== null && "message" in err) {
        return String((err as any).message);
    }
    return "Unknown error occurred";
};