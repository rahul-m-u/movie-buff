export { cn } from "cn"

export interface ValidationErrorItem {
    msg?: string;
    loc?: (string | number)[];
    type?: string;
}

export interface ErrorResponse {
    detail?: ValidationErrorItem[] | string;
    message?: string;
}

export function errorFormatter(error: unknown): string {

    if (!error) return "An unknown error occurred.";

    // Handle standard JS Error objects
    if (error instanceof Error) {
        return error.message;
    }

    // Handle plain strings
    if (typeof error === "string") {
        return error;
    }

    // Handle API error objects (e.g., FastAPI / Pydantic)
    if (typeof error === "object" && "detail" in error) {
        const detail = (error as ErrorResponse).detail;

        if (Array.isArray(detail)) {
            return detail
                .map((item) => item?.msg)
                .filter(Boolean)
                .join("\n");
        }

        if (typeof detail === "string") {
            return detail;
        }
    }

    // Fallback for generic { message: "..." } objects
    if (typeof error === "object" && "message" in error && typeof error.message === "string") {
        return error.message;
    }

    return "Something went wrong.";
}

