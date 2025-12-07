import React from "react";
import {getMockTeacher} from "./_components/mock-data";
import {TeacherPageClient} from "./_components/TeacherPageClient";

export default async function Page(props: PageProps<"/teachers/[id]">) {
    const params = await props.params;
    const data = getMockTeacher(params.id);

    return <TeacherPageClient initialData={data}/>;
}
