"use client"

import dynamic from "next/dynamic";

const UploadResource = dynamic(() => import("./upload-resource"))

const UploadResourceWrapper = () => {
    return (
        <div>
            <UploadResource/>
        </div>
    )
}
export default UploadResourceWrapper
