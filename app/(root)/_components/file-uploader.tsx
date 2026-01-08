import React from 'react'
import {Avatar, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {XIcon} from "lucide-react";
import {cn} from "@/lib/utils";

interface FileUploaderProps {
    previewUrl: string;
    onRemove: () => void;
    className?: string
}

const FileUploader = ({previewUrl, onRemove, className}: FileUploaderProps) => {
    return (
        <div className={cn("relative size-16", className)}>
            <Avatar className="w-20 h-20">
                <AvatarImage
                    src={previewUrl}
                    alt="Preview"
                    className="aspect-square object-cover"
                />
            </Avatar>
            <Button
                type="button"
                variant="ghost"
                className="absolute -top-1 left-18 size-6 rounded-full cursor-pointer"
                onClick={onRemove}
                aria-label="Remove image"
            >
                <XIcon className="size-4"/>
            </Button>
        </div>
    )
}
export default FileUploader
