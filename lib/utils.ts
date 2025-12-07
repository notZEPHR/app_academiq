import {type ClassValue, clsx} from "clsx";
import {twMerge} from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const calculateAge = (dob: string | Date) => {
    const birth = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();
    const hasNotHadBirthdayThisYear =
        today.getMonth() < birth.getMonth() ||
        (today.getMonth() === birth.getMonth() &&
            today.getDate() < birth.getDate());

    if (hasNotHadBirthdayThisYear) {
        age--;
    }

    return age;
};

export const getPasswordStrength = (password: string) => {
    // Basic signals
    const length = password.length
    const hasLower = /[a-z]/.test(password)
    const hasUpper = /[A-Z]/.test(password)
    const hasNumber = /\d/.test(password)
    const hasSpecial = /[^A-Za-z0-9]/.test(password)

    // Quick return for empty
    if (!password) {
        return {score: 0, color: "red-500"}
    }

    // Length scoring (max 40 pts)
    // 0-5: 0, 6: 10, 8: 20, 10: 30, 12+: 40
    let lengthScore = 0
    if (length >= 6 && length < 8) lengthScore = 10
    else if (length >= 8 && length < 10) lengthScore = 20
    else if (length >= 10 && length < 12) lengthScore = 30
    else if (length >= 12) lengthScore = 40

    // Variety scoring (max 60 pts)
    // give 15 pts for each character class present
    let varietyScore = 0
    const classes = [hasLower, hasUpper, hasNumber, hasSpecial]
    varietyScore = classes.reduce((acc, present) => acc + (present ? 15 : 0), 0)
    // bonus for having 3+ classes
    if (classes.filter(Boolean).length >= 3) varietyScore += 15
    // cap at 60
    varietyScore = Math.min(varietyScore, 60)

    let score = Math.min(100, lengthScore + varietyScore)

    // Ensure very short passwords remain weak
    if (length < 6) {
        score = Math.min(score, 25)
    }

    // Map score to color
    let color: string
    if (score < 40) color = "red-500"
    else if (score < 70) color = "yellow-500"
    else color = "emerald-500"

    return {score, color}
}