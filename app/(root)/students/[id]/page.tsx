import React from "react";
import {getMockStudent} from "./_components/mock-data";
import { StudentPageClient } from "./_components/StudentPageClient";

export default async function Page(props: PageProps<"/students/[id]">) {
    // In a real app, fetch data by ID here. Using mock data for now.
    const params = await props.params
    const data = getMockStudent(params.id);

    return (
        <StudentPageClient initialData={data} />
    );
}
