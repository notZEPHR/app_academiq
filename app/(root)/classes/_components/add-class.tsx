import React from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Plus} from "lucide-react";
import AddClassForm from "./add-class-form";

const AddClass = () => {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Classes</h1>
                <p className="text-muted-foreground">Manage all classes and grades</p>
            </div>
            <Dialog>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">
                        <Plus className="mr-2 h-4 w-4"/>
                        Add Class
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-4">
                    <DialogHeader className=" pl-6">
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <AddClassForm/>
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default AddClass
