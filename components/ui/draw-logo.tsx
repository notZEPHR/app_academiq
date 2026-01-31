'use client'

import {easeInOut, motion, type Variants} from 'framer-motion'

export default function AqDrawLogo({
                                       size = 200,
                                       color = '#6C63FF',
                                       strokeWidth = 3,
                                   }: {
    size?: number
    color?: string
    strokeWidth?: number
}) {
    const draw: Variants = {
        hidden: {
            pathLength: 0,
        },
        visible: (i: number) => ({
            pathLength: 1,
            transition: {
                pathLength: {
                    delay: i * 0.3,
                    duration: 1.2,
                    ease: easeInOut,
                },
            },
        }),
    }

    return (
        <motion.svg
            width={size}
            height={size}
            viewBox="0 0 200 200"
            fill="none"
            initial="hidden"
            animate="visible"
        >
            {/* Rounded square */}
            <motion.rect
                x="10"
                y="10"
                width="180"
                height="180"
                rx="30"
                stroke={color}
                strokeWidth={strokeWidth}
                variants={draw}
                custom={0}
            />

            {/* A */}
            <motion.path
                d="M60 140 L85 60 L110 140 M72 110 H98"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                variants={draw}
                custom={1}
            />

            {/* Q body */}
            <motion.ellipse
                cx="140"
                cy="100"
                rx="22"
                ry="40"
                stroke={color}
                strokeWidth={strokeWidth}
                variants={draw}
                custom={2}
            />

            {/* Q tail */}
            <motion.path
                d="M140 120 L155 145"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                variants={draw}
                custom={3}
            />
        </motion.svg>
    )
}
