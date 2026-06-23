interface Props {
    step: number;
    title: string;
    completed?: boolean;
    children: React.ReactNode;
}

export function WmsStepCard({
    step,
    title,
    completed,
    children,
}: Props) {
    return (
        <div className="rounded-xl md:rounded-2xl border bg-card overflow-hidden">
            <div className="border-b bg-muted/40 px-3 py-2 md:px-5 md:py-4">
                <div className="flex items-center gap-2 md:gap-3">
                    <div
                        className={`
                        h-6 w-6 md:h-8 md:w-8 rounded-full flex items-center justify-center text-xs md:text-sm font-bold
                        ${
                            completed
                                ? "bg-green-500 text-white"
                                : "bg-primary text-white"
                        }
                    `}
                    >
                        {step}
                    </div>

                    <h2 className="font-semibold text-sm md:text-base">
                        {title}
                    </h2>
                </div>
            </div>

            <div className="p-3 md:p-5">
                {children}
            </div>
        </div>
    );
}