import {type ClassValue, clsx} from "clsx";
import {twMerge} from "tailwind-merge";
import {Role, ROLES} from "@/lib/sidebar-data";
import {UAParser} from "ua-parser-js";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const isRole = (value: unknown): value is Role => {
    return typeof value === "string" && ROLES.includes(value as Role);
}

export const getFirstAndLastName = (name?: string) => {
    if (!name) return "";

    const parts = name.trim().split(/\s+/);
    const firstName = parts[0]
    const lastName = parts.length > 1 ? parts[parts.length - 1] : "";

    return lastName ? `${firstName} ${lastName}` : firstName;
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
    let varietyScore: number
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

export const getAvatarFallback = (receivers: string[]) => {
    const getInitials = (name: string) =>
        name
            .replace(/^(mr|mrs|ms|dr|prof)\.?\s+/i, "")
            .replace(/^parent\s*-\s*/i, "")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0].toUpperCase())
            .join("");

    const primary = getInitials(receivers[0]);
    const extraCount = receivers.length - 1;

    return extraCount > 0 ? `${primary}+${extraCount}` : primary;
}

export const formatReceiver = (receivers: string[]) => {
    if (receivers.length < 3) return receivers.join(", ");
    return `${receivers[0]} +${receivers.length - 1}`;
}

export const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const messageTime = new Date(timestamp);
    console.log("The message time", timestamp);
    const diff = Math.floor((now.getTime() - messageTime.getTime()) / 1000); // in seconds

    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
    return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? "s" : ""} ago`;
};

export const formatCurrency = (value: { amount: string }[]) => {
    const total = value.reduce(
        (sum, item) => sum + Number(item.amount), 0
    );

    return (
        total.toLocaleString("sw-TZ", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        })
    )
}

export const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(new Date(date));
}

export const getBrowserInformation = (userAgentInfo: UAParser.IResult | null) => {
    if (userAgentInfo === null) return "Unknown Device";
    if (userAgentInfo.browser.name === null && userAgentInfo.os.name === null) return "Unknown Device";
    if (userAgentInfo.browser.name === null) return userAgentInfo.os.name;
    if (userAgentInfo.os.name === null) return userAgentInfo.browser.name;

    return `${userAgentInfo.browser.name}, ${userAgentInfo.os.name}`;
}