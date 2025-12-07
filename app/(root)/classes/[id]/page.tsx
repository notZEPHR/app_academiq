import React from "react";
import { getMockClass } from "./_components/mock-data";
import { ClassPageClient } from "./_components/ClassPageClient";

export default async function Page(props: PageProps<"/classes/[id]">) {
  const params = await props.params;
  const data = getMockClass(params.id);

  return <ClassPageClient initialData={data} />;
}
