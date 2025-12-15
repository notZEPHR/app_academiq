import React from 'react'
import dynamic from "next/dynamic";

const SendMessage = dynamic(() => import("./send-message"))

const SendMessageWrapper = () => {
    return (
        <div>
            <SendMessage/>
        </div>
    )
}
export default SendMessageWrapper
