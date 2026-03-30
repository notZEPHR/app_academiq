'use client'

import React from 'react'
import dynamic from "next/dynamic";

const SendMessage = dynamic(() => import("./send-message"), {ssr: false});

const SendMessageWrapper = () => {
    return (
        <div>
            <SendMessage/>
        </div>
    )
}
export default SendMessageWrapper
