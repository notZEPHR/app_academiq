import {type ClassValue, clsx} from "clsx";
import {twMerge} from "tailwind-merge";
import {Role, ROLES} from "@/lib/sidebar-data";
import {SMS_ERROR_MAP} from "@/lib/sms-error-map";
import {Message} from "@/types/utils";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const isRole = (value: unknown): value is Role => {
    return typeof value === "string" && ROLES.includes(value as Role);
}

export const isHardRefresh = () => {
    if (typeof window === "undefined") return false;
    const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (!nav) return false
    return nav.type === "reload"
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

export const getAvatarFallback = (names: string[]) => {
    if (!names || names.length === 0) return "?";
    const getInitials = (name: string) => {
        if (!name) return "";

        return name
            .replace(/^(mr|mrs|ms|dr|prof)\.?\s+/i, "")
            .replace(/^parent\s*-\s*/i, "")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase())
            .join("");
    }

    const primary = getInitials(names[0] ?? "") || "?";
    const extraCount = names.length - 1;

    return extraCount > 0 ? `${primary}+${extraCount}` : primary;
}

export const formatReceiver = (receivers: string[]) => {
    const valid = receivers.filter(Boolean);
    if (valid.length === 0) return "";
    if (valid.length < 3) return valid.join(", ");
    return `${valid[0]} +${valid.length - 1}`;
}

export const formatTimeAgo = (timestamp?: string) => {
    if (!timestamp) return "";

    const now = new Date();
    const messageTime = new Date(timestamp);

    if (isNaN(messageTime.getTime())) {
        return timestamp
    }
    const diff = Math.floor(
        (now.getTime() - messageTime.getTime()) / 1000
    );

    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;

    const days = Math.floor(diff / 86400);
    return `${days} day${days > 1 ? "s" : ""} ago`;
};

export const formattedInbox = (message: Message[], userId?: string) => {
    return message.map((msg) => ({
        id: msg.id,
        title: msg.title,
        preview: msg.body.length > 100
            ? msg.body.slice(0, 100) + "..."
            : msg.body,
        body: msg.body,
        time: msg.time,
        type: msg.type ? msg.type : "received",
        receivers: msg.receivers,
        isRead: msg.isRead,
        sender: {
            id: msg?.senderId,
            name: msg?.senderId === userId ? "You" : msg?.senderName,
            image: msg?.senderImage
        },
    }))
}

export const formatTime = (time: string) => {
    if (!time) return;

    const parts = time.split(":").map(Number);
    if (parts.length < 2) return

    const hours = Number(parts[0])
    const minutes = Number(parts[1])

    if (isNaN(hours) || isNaN(minutes)) return

    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;

    return `${formattedHours}:${minutes.toString().padStart(2, "0")} ${period}`;
}

export const formatCurrency = (value: { amount: string }[] | string | number) => {
    const total =
        Array.isArray(value)
            ? value.reduce((sum, item) => sum + Number(item.amount), 0)
            : Number(value);

    return (
        total.toLocaleString("sw-TZ", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        })
    )
}

type FormatDateOptions = {
    timeStyle?: Intl.DateTimeFormatOptions["timeStyle"];
}

export const formatDate = (date: Date | null, options?: FormatDateOptions) => {
    if (!date) return "-";

    const {timeStyle} = options ?? {};
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        ...(timeStyle && {timeStyle}),
    }).format(new Date(date));
}

export const formatMonthYear = (input: string) => {
    const date = new Date(input);

    return date.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    })
}

export const getMonth = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC"
    })
}

export const splitDateTime = (value: Date | string) => {
    const date = new Date(value);
    const pad = (n: number) => n.toString().padStart(2, "0");

    return {
        date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
        time: `${date.getHours()}:${pad(date.getMinutes())}`,
    }
}

export const toDateTimeLocal = (value: Date | string) => {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);

    return local.toISOString().slice(0, 16);
}

export const formatUserNida = (value: string | number) => {
    const digits = value.toString().replace(/\D/g, "");

    if (digits.length !== 20) {
        throw new Error("Invalid NIDA number");
    }

    return `${digits.slice(0, 8)}-${digits.slice(8, 13)}-${digits.slice(13, 18)}-${digits.slice(18, 20)}`;
}

export const getBrowserInformation = (userAgentInfo: UAParser.IResult | null) => {
    if (userAgentInfo === null) return "Unknown Device";
    if (userAgentInfo.browser.name === null && userAgentInfo.os.name === null) return "Unknown Device";
    if (userAgentInfo.browser.name === null) return userAgentInfo.os.name;
    if (userAgentInfo.os.name === null) return userAgentInfo.browser.name;

    return `${userAgentInfo.browser.name}, ${userAgentInfo.os.name}`;
}

export const formatEventDate = (input: Date | string) => {
    if (!input) return "-";

    const eventDate = new Date(input);
    const today = new Date();

    eventDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const dayNames = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const diffInDays = (eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Tomorrow";

    const startOfWeek = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        d.setDate(d.getDate() + diff);
        return d;
    };

    const thisWeekStart = startOfWeek(today);
    const nextWeekStart = new Date(thisWeekStart);
    nextWeekStart.setDate(thisWeekStart.getDate() + 7);

    const followingWeekStart = new Date(thisWeekStart);
    followingWeekStart.setDate(thisWeekStart.getDate() + 14);

    if (eventDate >= thisWeekStart && eventDate < nextWeekStart) return dayNames[eventDate.getDay()];
    if (eventDate >= nextWeekStart && eventDate < followingWeekStart) return `Next ${dayNames[eventDate.getDay()]}`;

    return eventDate.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

export const formatEventTime = (time: string) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":").map(Number);
    if (!hours || !minutes) return "";
    const date = new Date();
    date.setHours(hours, minutes);

    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

export const capitalizeFirstLetter = (str?: string) => {
    return str ? str.replace(/\b\w/g, char => char.toUpperCase()) : "";
}

export const initials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export const getAttendanceUI = (rate?: number) => {
    const safeRate = Math.max(0, Math.min(rate ?? 0, 100))

    if (safeRate === 0) {
        return {
            rate: safeRate,
            status: "unknown",
            label: "No data",
            bgClass: "bg-muted",
            textClass: "text-muted-foreground",
        }
    }

    if (safeRate >= 90) {
        return {
            rate: safeRate,
            status: "excellent",
            label: "Excellent",
            bgClass: "bg-emerald-500",
            textClass: "text-emerald-600",
        }
    }

    if (safeRate >= 75) {
        return {
            rate: safeRate,
            status: "good",
            label: "Good",
            bgClass: "bg-lime-500",
            textClass: "text-lime-600",
        }
    }

    if (safeRate >= 50) {
        return {
            rate: safeRate,
            status: "warning",
            label: "Needs Attention",
            bgClass: "bg-amber-500",
            textClass: "text-amber-600",
        }
    }

    return {
        rate: safeRate,
        status: "critical",
        label: "Critical",
        bgClass: "bg-rose-500",
        textClass: "text-rose-600",
    }
};

export const normalizePhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) {
        throw new Error("Phone number is required");
    }
    if (phoneNumber.startsWith('0') && phoneNumber.length === 10) {
        return "255" + phoneNumber.slice(1);
    }

    if (phoneNumber.startsWith('+255') && phoneNumber.length === 12) {
        return phoneNumber;
    }

    throw new Error("Invalid phone number format");
}

export const revertPhoneNumber = (phoneNumber?: string | null) => {
    if (!phoneNumber) {
        throw new Error("Phone number is required");
    }

    if (phoneNumber.startsWith('255') && phoneNumber.length === 12) {
        return "0" + phoneNumber.slice(3);
    }

    throw new Error("Invalid phone number format");
}

export const getSmsErrorMessage = (code: number) => {
    return SMS_ERROR_MAP[code] || "An error occurred. Please try again.";
}

export const formatFileSize = (size: number) => {
    const KB = 1024;
    const MB = KB * 1024;

    if (size < MB) {
        const kb = size / KB;
        return `${Number.isInteger(kb) ? kb : kb.toFixed(1)}KB`
    }

    const mb = size / MB
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)}MB`
}

export const formatAmount = (value?: number | string) => {
    if (!value) return 0;
    const amount = typeof value === "string" ? Number(value.replace(/,/g, "")) : value;

    if (isNaN(amount)) return "";
    return amount.toLocaleString("en-US")
}