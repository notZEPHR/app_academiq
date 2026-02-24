"use client"
import React from "react"
import {Clock, MapPin,} from "lucide-react"
import {Badge} from "@/components/ui/badge"
import {
    Expandable,
    ExpandableCard,
    ExpandableCardContent,
    ExpandableCardHeader,
    ExpandableContent,
    ExpandableTrigger,
} from "@/components/ui/expandable"

type ScheduleCardsProps = {
    day: string
    subject: string
    startTime: string
    endTime: string
    location: string
}

export const ScheduleCards = ({day, subject, startTime, endTime, location}: ScheduleCardsProps) => {
    return (
        <Expandable
            expandDirection="both"
            expandBehavior="replace"
            initialDelay={0.2}
            onExpandStart={() => console.log("Expanding meeting card...")}
            onExpandEnd={() => console.log("Meeting card expanded!")}
            className="w-fit"
        >
            {({isExpanded}) => (
                <ExpandableTrigger>
                    <ExpandableCard
                        className="w-full relative"
                        collapsedSize={{width: 290}}
                        expandedSize={{width: 290}}
                        hoverToExpand={false}
                        expandDelay={200}
                        collapseDelay={500}
                    >
                        <ExpandableCardHeader>
                            <div className="flex justify-between items-start w-full">
                                <div className="flex items-start flex-col">
                                    <Badge
                                        variant="secondary"
                                        className="bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-100 mb-2"
                                    >
                                        {day}
                                    </Badge>
                                    <h3 className="font-semibold text-xl text-gray-800 dark:text-white">
                                        {subject}
                                    </h3>
                                </div>
                                {/*<TooltipProvider>*/}
                                {/*    <Tooltip>*/}
                                {/*        <TooltipTrigger asChild>*/}
                                {/*            <Button size="icon" variant="outline" className="h-8 w-8">*/}
                                {/*                <Calendar className="h-4 w-4"/>*/}
                                {/*            </Button>*/}
                                {/*        </TooltipTrigger>*/}
                                {/*        <TooltipContent>*/}
                                {/*            <p>Add to Calendar</p>*/}
                                {/*        </TooltipContent>*/}
                                {/*    </Tooltip>*/}
                                {/*</TooltipProvider>*/}
                            </div>
                        </ExpandableCardHeader>
                        <ExpandableCardContent>
                            <div className="flex flex-col items-start justify-between">
                                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                    <span>Click to {isExpanded ? "hide" : "show"} details</span>
                                </div>
                                <ExpandableContent preset="blur-md">
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                        <Clock className="h-4 w-4 mr-1"/>
                                        <span>{startTime} → {endTime}</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                        <MapPin className="h-4 w-4 mr-1"/>
                                        <span>Class {location}</span>
                                    </div>
                                </ExpandableContent>
                            </div>
                            <ExpandableContent preset="blur-md" stagger staggerChildren={0.2}>
                                {/*<p className="text-sm text-gray-700 dark:text-gray-200 mb-4">*/}
                                {/*    Weekly design sync to discuss ongoing projects, share updates,*/}
                                {/*    and address any design-related challenges.*/}
                                {/*</p>*/}
                                {/*<div className="space-y-2">*/}
                                {/*    <Button className="w-full bg-red-600 hover:bg-red-700 text-white">*/}
                                {/*        <Video className="h-4 w-4 mr-2"/>*/}
                                {/*        Join Meeting*/}
                                {/*    </Button>*/}
                                {/*    {isExpanded && (*/}
                                {/*        <Button variant="outline" className="w-full">*/}
                                {/*            <MessageSquare className="h-4 w-4 mr-2"/>*/}
                                {/*            Open Chat*/}
                                {/*        </Button>*/}
                                {/*    )}*/}
                                {/*</div>*/}
                            </ExpandableContent>
                        </ExpandableCardContent>
                        {/*<ExpandableContent preset="slide-up">*/}
                        {/*    <ExpandableCardFooter>*/}
                        {/*        <div*/}
                        {/*            className="flex items-center justify-between w-full text-sm text-gray-600 dark:text-gray-300">*/}
                        {/*            <span>Weekly</span>*/}
                        {/*            <span>Next: Mon, 10:00 AM</span>*/}
                        {/*        </div>*/}
                        {/*    </ExpandableCardFooter>*/}
                        {/*</ExpandableContent>*/}
                    </ExpandableCard>
                </ExpandableTrigger>
            )}
        </Expandable>
    )
}