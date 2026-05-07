"use client"

import React, {useEffect, useRef} from 'react'
import {NextStep, NextStepProvider, useNextStep} from "nextstepjs";
import type {CardComponentProps} from "nextstepjs";
import {steps} from "@/constants/utils";
import NextStepTourCard from "@/components/ui/nextstep-tour-card";

const TourScrollLock = () => {
    const {isNextStepVisible, currentTour} = useNextStep();
    const previousStyles = useRef<{
        htmlOverflow: string;
        bodyOverflow: string;
    } | null>(null);

    useEffect(() => {
        const shouldLockScroll = isNextStepVisible && !!currentTour;

        if (shouldLockScroll && !previousStyles.current) {
            previousStyles.current = {
                htmlOverflow: document.documentElement.style.overflow,
                bodyOverflow: document.body.style.overflow,
            };

            document.documentElement.style.overflow = "hidden";
            document.body.style.overflow = "hidden";
        }

        if (!shouldLockScroll && previousStyles.current) {
            document.documentElement.style.overflow = previousStyles.current.htmlOverflow;
            document.body.style.overflow = previousStyles.current.bodyOverflow;
            previousStyles.current = null;
        }

        return () => {
            if (previousStyles.current) {
                document.documentElement.style.overflow = previousStyles.current.htmlOverflow;
                document.body.style.overflow = previousStyles.current.bodyOverflow;
                previousStyles.current = null;
            }
        };
    }, [currentTour, isNextStepVisible]);

    return null;
}

const AppTour = ({children}: { children: React.ReactNode }) => {

    return (
        <NextStepProvider>
            <NextStep
                steps={steps}
                cardComponent={NextStepTourCard as React.ComponentType<CardComponentProps>}
            >
                <TourScrollLock/>
                {children}
            </NextStep>
        </NextStepProvider>
    )
}
export default AppTour
