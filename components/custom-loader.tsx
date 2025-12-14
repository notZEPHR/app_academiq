import {cn} from "@/lib/utils";

interface CustomLoaderProps {
    className?: string;
}

export default function CustomLoader({className}: CustomLoaderProps) {
    return (
        <div
            className={cn("border-background h-5 w-5 animate-spin rounded-full border-t-2 border-b-2 ease-linear", className)}></div>
    );
}
