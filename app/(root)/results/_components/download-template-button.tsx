import React from 'react'
import {Download} from "lucide-react";
import {Button} from "@/components/ui/button";

const DownloadTemplateButton = () => {
    return (
        <div>
            <Button
                variant="link"
                type="button"
                onClick={() => {
                    // Create a sample Excel template CSV content
                    const csvContent = `
                    Student Name,Subject,Score,Grade
                    John Doe,Mathematics,85,A
                    Jane Smith,Mathematics,92,A
                    Bob Johnson,Mathematics,78,B
                    Alice Williams,Mathematics,65,C
                    Charlie Brown,Mathematics,88,A`;
                    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
                    const link = document.createElement('a');
                    const url = URL.createObjectURL(blob);
                    link.setAttribute('href', url);
                    link.setAttribute('download', 'results_template.csv');
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
            >
                <Download className="h-4 w-4"/>
                Download Template
            </Button>
        </div>
    )
}
export default DownloadTemplateButton
