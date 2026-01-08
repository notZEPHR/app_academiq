"use client";

import React, {useEffect, useState} from "react";
import type {DepartmentBundle} from "./mock-data";
import {DepartmentHeader} from "./department-header";
import {DepartmentTabs} from "./department-tabs";

const DepartmentPageClient = ({initialData}: { initialData: DepartmentBundle }) => {

    const [data, setData] = useState<DepartmentBundle | null>(initialData);

    useEffect(() => {
        setData(initialData);
    }, [initialData]);

    if (!data) return null;

    return (
        <div className="space-y-6">
            <DepartmentHeader data={data}/>
            <DepartmentTabs {...data} />
        </div>
    );
};

export default DepartmentPageClient;
