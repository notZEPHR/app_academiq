"use client";

import {Search} from "lucide-react";
import {useRouter} from "next/navigation";
import React, {useState} from "react";
import {Label} from "@/components/ui/label";
import {SidebarGroup, SidebarGroupContent, SidebarInput,} from "@/components/ui/sidebar";
import {Route} from "next";

export function SearchForm({...props}: React.ComponentProps<"form">) {
    const router = useRouter();
    const [query, setQuery] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/search?q=${encodeURIComponent(query)}` as Route);
        }
    };

    return (
        <form {...props} onSubmit={handleSubmit}>
            <SidebarGroup className="py-0">
                <SidebarGroupContent className="relative">
                    <Label htmlFor="search" className="sr-only">
                        Search
                    </Label>
                    <SidebarInput
                        id="search"
                        placeholder="Search..."
                        className="pl-8"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <Search
                        className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none"/>
                </SidebarGroupContent>
            </SidebarGroup>
        </form>
    );
}
