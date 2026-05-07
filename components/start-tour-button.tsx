import {Button} from "@/components/ui/button";
import {useNextStep} from "nextstepjs";
import {Map} from "lucide-react";
import {useTourStore} from "@/lib/store/tour-store";
import {useEffect} from "react";

const StartTourButton = ({id}: { id: string }) => {
    const {startNextStep, isNextStepVisible} = useNextStep()
    const setTour = useTourStore((state) => state.setTour)

    useEffect(() => {
        if (isNextStepVisible) return
        setTour(false)
    }, [isNextStepVisible, setTour]);

    const handleStartTour = () => {
        setTour(true)
        startNextStep("dashboard-tour")
    }

    return (
        <Button
            id={id}
            variant="outline"
            onClick={handleStartTour}
            className="cursor-pointer shadow-lg"
        >
            <Map/>
            Take a tour
        </Button>
    )
}
export default StartTourButton
