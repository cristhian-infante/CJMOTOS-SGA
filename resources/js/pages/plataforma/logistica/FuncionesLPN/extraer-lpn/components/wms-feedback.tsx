import { AlertCircle, CheckCircle2 } from "lucide-react";

interface Props {
    type: "success" | "error";
    message: string;
}

export function WmsFeedback({ type, message }: Props) {
    const success = type === "success";

    return (
        <div
            className={`
                mb-4 md:mb-6 rounded-xl md:rounded-2xl border p-3 md:p-4
                ${success
                    ? "border-green-500/20 bg-green-500/10"
                    : "border-red-500/20 bg-red-500/10"
                }
            `}
        >
            <div className="flex items-center gap-2 md:gap-3">
                {success ? (
                    <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-green-500" />
                ) : (
                    <AlertCircle className="h-4 w-4 md:h-5 md:w-5 text-red-500" />
                )}

                <span className="text-sm md:text-base font-medium">
                    {message}
                </span>
            </div>
        </div>
    );
}