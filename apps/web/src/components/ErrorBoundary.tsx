import { Component, type ErrorInfo, type ReactNode } from "react";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router-dom";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { getErrorMessage } from "@/lib/getErrorMessage";

interface ErrorFallbackProps {
    title?: string;
    message: string;
    details?: string;
    fullScreen?: boolean;
    onRetry?: () => void;
    onGoHome?: () => void;
}

/**
 * Shared accessible fallback card rendered by both React and Router error boundaries.
 */
export function ErrorFallback({
    title = "Something went wrong",
    message,
    details,
    fullScreen = true,
    onRetry,
    onGoHome,
}: ErrorFallbackProps) {
    return (
        <div
            role="alert"
            className={
                fullScreen
                    ? "min-h-screen flex items-center justify-center p-4 bg-background"
                    : "h-full flex items-center justify-center p-4 bg-background"
            }
        >
            <Card className="w-full max-w-md border-destructive/20">
                <CardHeader className="text-center space-y-3">
                    <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
                        <AlertTriangle className="size-6" aria-hidden="true" />
                    </div>
                    <CardTitle className="text-xl font-semibold tracking-tight">
                        {title}
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground break-words">
                        {message}
                    </CardDescription>
                </CardHeader>

                {import.meta.env.DEV && details ? (
                    <CardContent>
                        <pre className="max-h-40 overflow-auto rounded-md bg-muted p-3 text-xs text-muted-foreground whitespace-pre-wrap break-words">
                            {details}
                        </pre>
                    </CardContent>
                ) : null}

                <CardFooter className="flex flex-col sm:flex-row gap-2 justify-center">
                    {onRetry ? (
                        <Button type="button" onClick={onRetry} className="w-full sm:w-auto">
                            <RefreshCw className="size-4" aria-hidden="true" />
                            Try again
                        </Button>
                    ) : null}
                    {onGoHome ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onGoHome}
                            className="w-full sm:w-auto"
                        >
                            <Home className="size-4" aria-hidden="true" />
                            Go home
                        </Button>
                    ) : null}
                </CardFooter>
            </Card>
        </div>
    );
}

interface AppErrorBoundaryProps {
    children: ReactNode;
}

interface AppErrorBoundaryState {
    error: Error | null;
}

/**
 * Top-level React Error Boundary for catching render errors outside or above the router.
 */
export class AppErrorBoundary extends Component<
    AppErrorBoundaryProps,
    AppErrorBoundaryState
> {
    state: AppErrorBoundaryState = { error: null };

    static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("[AppErrorBoundary]", error, info.componentStack);
    }

    private handleRetry = () => {
        this.setState({ error: null });
    };

    private handleGoHome = () => {
        this.setState({ error: null });
        window.location.assign("/");
    };

    render() {
        const { error } = this.state;
        if (error) {
            return (
                <ErrorFallback
                    title="Application Error"
                    message={getErrorMessage(error, "An unexpected error occurred.")}
                    details={error.stack ?? error.message}
                    onRetry={this.handleRetry}
                    onGoHome={this.handleGoHome}
                />
            );
        }

        return this.props.children;
    }
}

interface RouteErrorBoundaryProps {
    fullScreen?: boolean;
}

/**
 * React Router `errorElement` boundary handling thrown route errors and HTTP responses.
 */
export function RouteErrorBoundary({ fullScreen = true }: RouteErrorBoundaryProps) {
    const error = useRouteError();
    const navigate = useNavigate();

    let title = "Something went wrong";
    let message = "An unexpected error occurred while loading this page.";
    let details: string | undefined;

    if (isRouteErrorResponse(error)) {
        title = error.status === 404 ? "Page not found" : `Error ${error.status}`;
        message =
            error.status === 404
                ? "The page you are looking for does not exist or has been moved."
                : getErrorMessage(error.data, error.statusText || message);
    } else if (error) {
        message = getErrorMessage(error, message);
        details = error instanceof Error ? error.stack ?? error.message : JSON.stringify(error, null, 2);
    }

    return (
        <ErrorFallback
            title={title}
            message={message}
            details={details}
            fullScreen={fullScreen}
            onRetry={() => navigate(0)}
            onGoHome={() => navigate("/", { replace: true })}
        />
    );
}
