'use client'

import {motion, Variants} from "framer-motion"
import React from 'react'

const svgVariants: Variants = {
    hidden: {opacity: 0},
    visible: {
        opacity: 1,
        transition: {duration: 0.1}
    }
}

const letterVariants: Variants = {
    hidden: {
        opacity: 0,
        pathLength: 0
    },
    visible: {
        opacity: 1,
        pathLength: 1,
        transition: {
            duration: 1,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "reverse",
            repeatDelay: 0.5
        }
    }
}

const borderVariants: Variants = {
    hidden: {
        opacity: 0,
        pathLength: 0
    },
    visible: {
        opacity: 1,
        pathLength: 1,
        transition: {
            duration: 1,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "reverse",
            repeatDelay: 0.5
        }
    }
}

const AcademiqLoader = () => {
    return (
        <div className="flex justify-center items-center min-h-screen">
            <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                xmlnsXlink="http://www.w3.org/1999/xlink"
                width="200"
                zoomAndPan="magnify"
                viewBox="0 0 375 374.999991"
                height="200"
                preserveAspectRatio="xMidYMid meet"
                variants={svgVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.path
                    variants={borderVariants}
                    strokeLinecap="butt"
                    transform="matrix(0.75, 0, 0, 0.75, 113.343748, 112.499993)"
                    fill="none"
                    strokeLinejoin="miter"
                    d="M 0.00000232388 22.000011 L 0.00000232388 178.000022 C 0.00000232388 190.151064 9.848961 200.000023 22.000004 200.000023 L 175.750014 200.000023 C 187.901056 200.000023 197.750015 190.151064 197.750015 178.000022 L 197.750015 22.000011 C 197.750015 9.848969 187.901056 0.00000985 175.750014 0.00000985 L 22.000004 0.00000985 C 9.848961 0.00000985 0.00000232388 9.848969 0.00000232388 22.000011 Z M 0.00000232388 22.000011 "
                    stroke="#6b5ce8"
                    strokeWidth="4"
                    strokeOpacity="1"
                    strokeMiterlimit="4"/>

                <motion.path
                    transform="translate(140.102633, 213.377168)"
                    stroke="#6b5ce8"
                    strokeWidth="2"
                    fill="transparent"
                    variants={letterVariants}
                    d="M 20.84375 -60.984375 L 25.46875 -60.984375 L 43.6875 0 L 40.296875 0 L 35.421875 -16.28125 L 10.8125 -16.28125 L 6.015625 0 L 2.625 0 Z M 23.15625 -57.890625 L 11.65625 -19.21875 L 34.578125 -19.21875 Z M 23.15625 -57.890625 "/>

                <motion.path
                    transform="translate(185.484153, 213.377168)"
                    stroke="#6b5ce8"
                    strokeWidth="2"
                    fill="transparent"
                    variants={letterVariants}
                    d="M 24.703125 0.765625 C 18.160156 0.765625 13.21875 -1.519531 9.875 -6.09375 C 6.53125 -10.675781 4.859375 -18.164062 4.859375 -28.5625 L 4.859375 -31.640625 C 4.859375 -42.085938 6.53125 -49.585938 9.875 -54.140625 C 13.21875 -58.703125 18.160156 -60.984375 24.703125 -60.984375 C 31.285156 -60.984375 36.234375 -58.703125 39.546875 -54.140625 C 42.867188 -49.585938 44.53125 -42.085938 44.53125 -31.640625 L 44.53125 -28.5625 C 44.53125 -20.425781 43.515625 -14.09375 41.484375 -9.5625 C 39.453125 -5.039062 36.40625 -2.007812 32.34375 -0.46875 L 35.5 7.71875 L 32.03125 7.71875 L 29.328125 0.3125 C 27.890625 0.613281 26.347656 0.765625 24.703125 0.765625 Z M 26.25 -16.4375 L 31.265625 -3.234375 C 34.609375 -4.578125 37.113281 -7.28125 38.78125 -11.34375 C 40.457031 -15.40625 41.296875 -21.144531 41.296875 -28.5625 L 41.296875 -31.640625 C 41.296875 -41.109375 39.941406 -47.875 37.234375 -51.9375 C 34.535156 -56.007812 30.4375 -58.046875 24.9375 -58.046875 L 24.46875 -58.046875 C 19.007812 -58.046875 14.914062 -56.007812 12.1875 -51.9375 C 9.46875 -47.875 8.109375 -41.109375 8.109375 -31.640625 L 8.109375 -28.5625 C 8.109375 -19.09375 9.46875 -12.320312 12.1875 -8.25 C 14.914062 -4.1875 19.007812 -2.15625 24.46875 -2.15625 L 24.9375 -2.15625 C 26.164062 -2.15625 27.269531 -2.234375 28.25 -2.390625 L 23.15625 -16.4375 Z M 26.25 -16.4375 "/>
            </motion.svg>
        </div>
    )
}
export default AcademiqLoader
