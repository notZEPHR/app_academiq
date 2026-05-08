"use client";

import type {CardComponentProps} from "nextstepjs";

import {Button} from "@/components/ui/button";
import {Card, CardContent, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";

const NextStepTourCard = ({
                              step,
                              currentStep,
                              totalSteps,
                              nextStep,
                              prevStep,
                              skipTour,
                              arrow,
                          }: CardComponentProps) => {
    const isLastStep = currentStep === totalSteps - 1;

    return (
        <Card className="w-88 border-border bg-popover text-popover-foreground shadow-lg">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-foreground">
                    {step.icon && <span className="text-xl">{step.icon}</span>}
                    <span>{step.title}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
                <div className="text-muted-foreground text-sm leading-relaxed">{step.content}</div>
                {arrow}
            </CardContent>
            <CardFooter className="flex items-center justify-between gap-2 pt-2">
                <p className="text-muted-foreground text-xs">
                    {currentStep + 1} / {totalSteps}
                </p>
                <div className="flex items-center gap-2">
                    {currentStep > 0 && (
                        <Button size="sm" type="button" variant="outline" onClick={prevStep}>
                            Previous
                        </Button>
                    )}
                    <Button size="sm" type="button" onClick={nextStep}>
                        {isLastStep ? "Finish" : "Next"}
                    </Button>
                    {step.showSkip && skipTour && (
                        <Button size="sm" type="button" variant="ghost" onClick={skipTour}>
                            Skip
                        </Button>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
};

export default NextStepTourCard;
