import z from "zod";

export const SignUpSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    password: z
        .string()
        .min(6, "Password must be at least 6 characters"),
    gender: z
        .enum(["male", "female"]),
    user_role: z
        .enum(["admin", "teacher", "parent", "accountant", "secretary"])
        .nullable()
});

export const SignInSchema = z.object({
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    password: z
        .string()
        .min(6, "Password must be at least 6 characters"),
});

export const forgotPasswordSchema = z.object({
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
});

export const resetPasswordSchema = z
    .object({
        password: z.string().min(6, "Password must be at least 6 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export const emailOTPSchema = z.object({
    otp: z.string().length(6, "OTP should have 6 digits"),
})

export const TwoFactorSchema = z.object({
    token: z.string().length(6, "Code must be 6 digits"),
});

export const PasskeySchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
})

export const AddInviteSchema = z.object({
    userOrganizationId: z
        .string()
        .min(1, "Please select an Organization"),
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    user_role: z
        .enum(["admin", "teacher", "parent", "accountant", "secretary"])
});

// Form schema for each step in student registration and editing
export const guardianSchema = z.discriminatedUnion("existing", [
    // ── Existing guardian ──────────────────────────────────────
    z.object({
        existing: z.literal(true),
        guardianId: z.string().min(1, "Please select a guardian"),
        nida: z.string().regex(/^\d{20}$/, "NIDA must be 20 digits"),
        relationship: z.enum(["father", "mother", "guardian", "sibling"], {
            message: "Please select a relationship"
        }),
        // hydrated from fetch – optional in schema
        name: z.string().optional(),
        phone: z.string().optional(),
        email: z.email().optional().or(z.literal("")),
        address: z.string().optional(),
        gender: z.enum(["male", "female"]).optional(),
        region: z.string().optional(),
        zipCode: z.string().optional(),
    }),
    // ── New guardian ───────────────────────────────────────────
    z.object({
        existing: z.literal(false),
        guardianId: z.string().optional(),
        name: z.string().min(2, "Name must be at least 2 characters")
            .transform(v => v.toLowerCase()),
        phone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
        email: z.email("Please enter a valid email address")
            .transform(v => v.toLowerCase()),
        nida: z.string().regex(/^\d{20}$/, "NIDA must be 20 digits"),
        relationship: z.enum(["father", "mother", "guardian", "sibling"], {
            message: "Please select a relationship"
        }),
        address: z.string().min(5, "Address must be at least 5 characters")
            .transform(v => v.toLowerCase()),
        gender: z.enum(["male", "female"], {
            message: "Please select a gender"
        }),
        region: z.string().min(2, "Region must be at least 2 characters")
            .transform(v => v.toLowerCase()),
        zipCode: z.string().min(5, "Zip code must be at least 5 characters"),
    }),
]);


// export const guardianSchema = z.object({
//     existing: z
//         .boolean(),
//     name: z
//         .string()
//         .min(2, "First name must be at least 2 characters")
//         .transform(v => v.toLowerCase()),
//     phone: z
//         .string()
//         .regex(/^\d{10}$/, "Phone number must be 10 digits"),
//     email: z
//         .email("Please enter a valid email address")
//         .transform(v => v.toLowerCase()),
//     nida: z
//         .string()
//         .regex(/^\d{20}$/, "NIDA must be 20 digits"),
//     relationship: z
//         .enum(["father", "mother", "guardian", "sibling"], "Please select a relationship"),
//     address: z
//         .string()
//         .min(5, "Address must be at least 5 characters")
//         .transform(v => v.toLowerCase()),
//     gender: z
//         .enum(["male", "female"], "Please select a gender"),
//     region: z
//         .string()
//         .min(2, "Region must be at least 2 characters")
//         .transform(v => v.toLowerCase()),
//     zipCode: z
//         .string()
//         .min(5, "Zip code must be at least 5 characters"),
// });
//
export const applicationSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    gender: z
        .enum(["male", "female"], "Please select a gender"),
    dateOfBirth: z
        .string()
        .min(1, "Please choose a date of birth"),
    image: z
        .instanceof(File)
        .nullable()
        .refine((file) => file !== null, "Please upload teacher's photo")
        .refine(
            (file) =>
                file
                    ? ["image/jpeg", "image/jpg", "image/png", "image/svg+xml", "image/gif"].includes(file.type)
                    : false,
            "Only JPEG, JPG, PNG, SVG and GIF files are allowed"),
    address: z
        .string()
        .min(5, "Address must be at least 5 characters")
        .transform(v => v.toLowerCase()),
    region: z
        .string()
        .min(2, "Region must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    zipCode: z
        .string()
        .min(5, "Zip code must be at least 5 characters"),
    applicationNumber: z
        .string()
        .min(3, "Please enter the application number"),
    departmentId: z
        .string()
        .min(1, "Please choose a department"),
    classId: z
        .string()
        .min(1, "Please choose a class"),
    guardians: z
        .array(guardianSchema)
        .length(2, "Exactly two guardians are required")
});
export const addApplicationSchema = applicationSchema
export const editApplicationSchema = applicationSchema

// Form schema for teacher registration and editing
export const addTeacherSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    phone: z
        .string()
        .regex(/^\d{10}$/, "Phone number must be 10 digits"),
    gender: z
        .enum(["male", "female"])
        .optional(),
    nida: z
        .string()
        .regex(/^\d{20}$/, "NIDA must be 20 digits"),
    dateOfBirth: z
        .string()
        .min(1, "Please choose a date of birth"),
    image: z
        .instanceof(File)
        .nullable()
        .refine((file) => file !== null, "Please upload teacher's photo")
        .refine(
            (file) =>
                file
                    ? ["image/jpeg", "image/jpg", "image/png", "image/svg+xml", "image/gif"].includes(file.type)
                    : false,
            "Only JPEG, JPG, PNG, SVG and GIF files are allowed"),
    address: z
        .string()
        .min(5, "Address must be at least 5 characters")
        .transform(v => v.toLowerCase()),
    region: z
        .string()
        .min(2, "Region must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    zipCode: z
        .string()
        .optional(),
    hireDate: z
        .string()
        .min(1, "Please choose a hire date"),
    departmentId: z
        .string()
        .min(1, "Please choose a department")
        .transform(v => v.toLowerCase()),
    resume: z
        .instanceof(File)
        .nullable()
        .refine((file) => file !== null, "Please upload the resume")
        .refine((file) => file?.type === "application/pdf", "Only PDF files are allowed"),
})

export const editTeacherSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    phone: z
        .string()
        .regex(/^\d{10}$/, "Phone number must be 10 digits"),
    gender: z
        .enum(["male", "female"])
        .optional(),
    nida: z
        .string()
        .regex(/^\d{20}$/, "NIDA must be 20 digits"),
    dateOfBirth: z
        .string()
        .min(1, "Please choose a date of birth"),
    image: z
        .union([
            z
                .instanceof(File)
                .nullable()
                .refine(
                    (file) =>
                        file
                            ? ["image/jpeg", "image/jpg", "image/png", "image/svg+xml", "image/gif"].includes(file.type)
                            : false,
                    "Only JPEG, JPG, PNG, SVG and GIF files are allowed"),
            z.string(),
        ])
        .optional(),
    address: z
        .string()
        .min(5, "Address must be at least 5 characters")
        .transform(v => v.toLowerCase()),
    region: z
        .string()
        .min(2, "Region must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    zipCode: z
        .string()
        .optional(),
    hireDate: z
        .string()
        .min(1, "Please choose a hire date"),
    departmentId: z
        .string()
        .min(1, "Please choose a department")
        .transform(v => v.toLowerCase()),
    subjectId: z
        .union([
            z.string().min(1, "Please choose a subject"),
            z.array(
                z.string().min(1, "Please choose a subject"),
            ).min(1, "Please choose at least one subject"),
        ])
        .transform((value) =>
            Array.isArray(value)
                ? value.map(v => v.toLowerCase())
                : value.toLowerCase()
        ),
    status: z
        .enum(["active", "suspended", "inactive"])
});

export const editStudentSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    gender: z
        .enum(["male", "female"])
        .optional(),
    dateOfBirth: z
        .string()
        .min(1, "Please choose a date of birth"),
    image: z
        .union([
            z
                .instanceof(File)
                .nullable()
                .refine(
                    (file) =>
                        file
                            ? ["image/jpeg", "image/jpg", "image/png", "image/svg+xml", "image/gif"].includes(file.type)
                            : false,
                    "Only JPEG, JPG, PNG, SVG and GIF files are allowed"),
            z.string(),
        ])
        .optional(),
    admissionNumber: z
        .string()
        .min(3, "Admission number must be at least 3 characters")
        .transform(v => v.toLowerCase()),
    class: z
        .string()
        .min(1, "Please choose a class")
        .transform(v => v.toLowerCase()),
    enrollmentDate: z
        .string()
        .min(1, "Please choose an enrollment date"),
    status: z
        .enum(["active", "suspended", "expelled", "inactive"])
});

// Form schema for each step in creating an organization
export const organizationInfoSchema = z.object({
    name: z
        .string()
        .min(2, "Organization name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    address: z
        .string()
        .min(2, "Address must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    region: z
        .string()
        .min(2, "Region must be at least 2 characters")
        .transform(v => v.toLowerCase()),
});

export const gradeScaleSchema = z.array(
    z.object({
        letterGrade: z
            .string()
            .trim()
            .min(1)
            .transform((v) => v.toLowerCase()),
        minScore: z.number().int().min(0).max(100),
        maxScore: z.number().int().min(0).max(100),
    })
)
    .min(1, "At least one grade is required")
    .superRefine((grades, ctx) => {
        grades.forEach((g, i) => {
            if (g.minScore >= g.maxScore) {
                ctx.addIssue({
                    path: [i, "minScore"],
                    message: "Minimum value must be less than maximum value",
                    code: "custom",
                })
            }
        });

        const seen = new Set<string>();
        grades.forEach((g, i) => {
            const gradeUpper = g.letterGrade.trim().toUpperCase();
            if (seen.has(gradeUpper)) {
                ctx.addIssue({
                    path: [i, "letterGrade"],
                    message: "Duplicate grade",
                    code: "custom",
                });
            }
            seen.add(gradeUpper);
        })

        const sorted = grades
            .map((g, i) => ({...g, index: i}))
            .sort((a, b) => a.minScore - b.minScore);
        for (let i = 1; i < sorted.length; i++) {
            const prev = sorted[i - 1];
            const curr = sorted[i];

            if (!curr || !prev) continue;
            if (curr.minScore <= prev.maxScore) {
                ctx.addIssue({
                    path: [curr.index, "minScore"],
                    message: `Overlaps with grade ${prev?.letterGrade}`,
                    code: "custom"
                });
            }
        }

    })


// Form Schema for adding and editing a class
export const addClassSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    teacherId: z
        .string()
        .min(1, "Please choose a class teacher"),
    departmentId: z
        .string()
        .min(1, "Please choose a department"),
});

export const editClassSchema = z.object({
    id: z
        .string().min(1, "Class ID is required"),
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    teacherId: z
        .string()
        .min(1, "Please choose a class teacher"),
    departmentId: z
        .string()
        .min(1, "Please choose a department"),
});


// Form Schema for adding and editing a department
export const addDepartmentSchema = z.object({
    name: z
        .string()
        .min(2, "Department name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    head: z
        .string()
        .optional()
});

export const editDepartmentSchema = z.object({
    id: z
        .string().min(1, "Department ID is required"),
    name: z
        .string()
        .min(2, "Department name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    head: z
        .string()
        .min(2, "Head of department must be at least 2 characters"),
});


// Form Schema for adding and editing a schedule
const attendanceStatusEnum = z.enum(["present", "absent"])

const noteSchema = z.object({
    note: z.string().min(1),
    type: z.enum(["positive", "neutral", "warning"]),
})

export const addAttendanceSchema = z.object({
    classId: z
        .string()
        .min(1, "Class name must be at least 1 characters"),
    attendance: z.record(
        z.string(),
        attendanceStatusEnum,
    ).refine(
        (value) => Object.keys(value).length > 0,
        "Attendance map cannot be empty"
    ),
    notes: z.record(z.string(), noteSchema).optional()
});

export const editAttendanceSchema = z.object({
    attendance: z.string(),
    notes: z.string().optional(),
    type: z.string().optional()
});


// Form Schema for adding and editing an exam
export const addExamSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    departmentId: z
        .string()
        .min(1, "Please select a department"),
    classes: z
        .array(z.string())
        .min(1, "Please select at least one class"),
    date: z
        .string()
        .min(1, "Please select a date"),
    startTime: z.string(),
    endTime: z.string(),
    description: z.string().optional(),
}).superRefine(
    (data, ctx) => {
        const now = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const examDate = new Date(data.date);
        examDate.setHours(0, 0, 0, 0);

        if (examDate < today) {
            ctx.addIssue({
                code: "custom",
                message: "Exam date cannot be in the past",
                path: ["date"],
            });
        }
        const startParts = data.startTime.split(':')
        const endParts = data.endTime.split(':')

        if (startParts.length !== 2 || endParts.length !== 2) {
            ctx.addIssue({
                code: "custom",
                message: "Invalid time format",
                path: ["startTime"],
            });
            return
        }

        const [sh, sm] = startParts as [string, string];
        const [eh, em] = endParts as [string, string];

        const start = Number(sh) * 60 + Number(sm);
        const end = Number(eh) * 60 + Number(em);

        if (end <= start) {
            ctx.addIssue({
                code: "custom",
                message: "End time must be after start time",
                path: ["endTime"],
            });
        }

        if (examDate.getTime() === today.getTime()) {
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            if (start <= currentMinutes) {
                ctx.addIssue({
                    code: "custom",
                    message: "Start time cannot be in the past",
                    path: ["startTime"],
                });
            }
        }
    }
);

export const editExamSchema = z.object({
    id: z
        .string()
        .min(1, "Exam ID is required"),
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    classes: z
        .array(z.string())
        .min(1, "Please select at least one class"),
    date: z
        .string()
        .min(1, "Please select a date"),
    startTime: z.string(),
    endTime: z.string(),
    description: z.string().optional(),
}).superRefine(
    (data, ctx) => {
        const now = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const examDate = new Date(data.date);
        examDate.setHours(0, 0, 0, 0);

        if (examDate < today) {
            ctx.addIssue({
                code: "custom",
                message: "Exam date cannot be in the past",
                path: ["date"],
            });
        }
        const startParts = data.startTime.split(':')
        const endParts = data.endTime.split(':')

        if (startParts.length < 2 || endParts.length < 2) {
            ctx.addIssue({
                code: "custom",
                message: "Invalid time format",
                path: ["startTime"],
            });
            return
        }

        const [sh, sm] = startParts as [string, string];
        const [eh, em] = endParts as [string, string];

        const start = Number(sh) * 60 + Number(sm);
        const end = Number(eh) * 60 + Number(em);

        if (end <= start) {
            ctx.addIssue({
                code: "custom",
                message: "End time must be after start time",
                path: ["endTime"],
            });
        }

        if (examDate.getTime() === today.getTime()) {
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            if (start <= currentMinutes) {
                ctx.addIssue({
                    code: "custom",
                    message: "Start time cannot be in the past",
                    path: ["startTime"],
                });
            }
        }
    }
);


// Excel file will contain, class name, average grade, average score, all students with their subjects and
// respective marks
export const uploadResultSchema = z.object({
    name: z
        .string()
        .min(1., "Please enter the name of the exam")
        .transform(v => v.toLowerCase()),
    classId: z
        .string()
        .min(1, "Please select a class"),
    results: z
        .instanceof(File)
        .nullable()
        .refine((file) => file !== null, "Excel file is required"),
})

export const editResultSchema = z.object({
    id: z
        .string()
        .min(1, "Result ID is required"),
    exam: z
        .string()
        .min(1, "Exam must be at least 1 character")
        .transform(v => v.toLowerCase()),
    results: z
        .instanceof(File)
        .nullable()
        .refine((file) => file !== null, "Excel file is required"),
});


// Form Schema for adding and editing a timetable/schedule
const periodSchema = z.object({
    name: z
        .string()
        .min(1, "Period name is required")
        .transform(v => v.toLowerCase()),
    startTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format"),
    endTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format"),
})

const addPeriodSchema = periodSchema
const editPeriodSchema = periodSchema.extend({
    id: z.string().optional(),
})

export const createPeriodsSchema = z.object({
    periods: z.array(addPeriodSchema).min(1, "Please add at least one period")
}).superRefine((data, ctx) => {
    // Validate that end time is after start time
    const toMinutes = (time: string) => {
        const [h, m] = time.split(':') as [string, string];
        return Number(h) * 60 + Number(m);
    }

    const seenNames = new Set<string>();
    const seenStartTimes = new Set<string>();
    const seenEndTimes = new Set<string>();

    data.periods.forEach((p, i) => {
        if (seenNames.has(p.name)) {
            ctx.addIssue({
                code: "custom",
                message: `Duplicate period name: ${p.name}`,
                path: ["periods", i, "name"],
            });
        }

        seenNames.add(p.name)

        if (seenStartTimes.has(p.startTime)) {
            ctx.addIssue({
                code: "custom",
                message: `Duplicate start time: ${p.startTime}`,
                path: ["periods", i, "startTime"],
            });
        }
        seenStartTimes.add(p.startTime)

        if (seenEndTimes.has(p.endTime)) {
            ctx.addIssue({
                code: "custom",
                message: `Duplicate end time: ${p.endTime}`,
                path: ["periods", i, "endTime"],
            });
        }
        seenStartTimes.add(p.endTime)
    })
    const sorted = data.periods
        .map((p, i) => ({...p, index: i}))
        .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)
        );

    for (let i = 0; i < sorted.length; i++) {
        const curr = sorted[i]!;
        const start = toMinutes(curr.startTime);
        const end = toMinutes(curr.endTime);
        if (end <= start) {
            ctx.addIssue({
                code: "custom",
                message: "Period end time must be after start time",
                path: ["periods", curr.index, "endTime"],
            });
        }

        if (i > 0) {
            const prev = sorted[i - 1]!;
            const prevEnd = toMinutes(prev.endTime);

            if (start < prevEnd) {
                ctx.addIssue({
                    code: "custom",
                    message: "Periods cannot overlap",
                    path: ["periods", curr.index, "startTime"],
                });
            }
        }
    }
});

export const editPeriodsSchema = z.object({
    periods: z.array(editPeriodSchema).min(1, "Please add at least one period")
}).superRefine((data, ctx) => {
    // Validate that end time is after start time
    const toMinutes = (time: string) => {
        const [h, m] = time.split(':') as [string, string];
        return Number(h) * 60 + Number(m);
    }

    const seenNames = new Set<string>();
    const seenStartTimes = new Set<string>();
    const seenEndTimes = new Set<string>();

    data.periods.forEach((p, i) => {
        if (seenNames.has(p.name)) {
            ctx.addIssue({
                code: "custom",
                message: `Duplicate period name: ${p.name}`,
                path: ["periods", i, "name"],
            });
        }

        seenNames.add(p.name)

        if (seenStartTimes.has(p.startTime)) {
            ctx.addIssue({
                code: "custom",
                message: `Duplicate start time: ${p.startTime}`,
                path: ["periods", i, "startTime"],
            });
        }
        seenStartTimes.add(p.startTime)

        if (seenEndTimes.has(p.endTime)) {
            ctx.addIssue({
                code: "custom",
                message: `Duplicate end time: ${p.endTime}`,
                path: ["periods", i, "endTime"],
            });
        }
        seenStartTimes.add(p.endTime)
    })
    const sorted = data.periods
        .map((p, i) => ({...p, index: i}))
        .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)
        );

    for (let i = 0; i < sorted.length; i++) {
        const curr = sorted[i]!
        const start = toMinutes(curr.startTime);
        const end = toMinutes(curr.endTime);
        if (end <= start) {
            ctx.addIssue({
                code: "custom",
                message: "Period end time must be after start time",
                path: ["periods", curr.index, "endTime"],
            });
        }

        if (i > 0) {
            const prev = sorted[i - 1]!
            const prevEnd = toMinutes(prev.endTime);

            if (start < prevEnd) {
                ctx.addIssue({
                    code: "custom",
                    message: "Periods cannot overlap",
                    path: ["periods", curr.index, "startTime"],
                });
            }
        }
    }
});


const timetableSchema = z.object({
    periodId: z
        .string()
        .min(1, "Period name is required"),
    monday: z.string().optional().nullable(),
    tuesday: z.string().optional().nullable(),
    wednesday: z.string().optional().nullable(),
    thursday: z.string().optional().nullable(),
    friday: z.string().optional().nullable(),
})

const addTimetableSchema = timetableSchema
const editTimetableSchema = timetableSchema.extend({
    id: z.string().min(1, "Timetable ID is required"),
})

export const addScheduleSchema = z.object({
    classId: z
        .string()
        .min(1, "Please select a class"),
    timetable: z.array(addTimetableSchema).min(1, "Please add at least one schedule")
})

export const editScheduleSchema = z.object({
    classId: z
        .string()
        .min(1, "Please select a class"),
    timetable: z.array(editTimetableSchema).min(1, "Please add at least one schedule")
})

// Form Schema for adding and editing an assignment
const assignmentSchema = z.object({
    name: z
        .string()
        .min(1, "Assignment name is required")
        .transform(v => v.toLowerCase()),
    description: z
        .string()
        .optional(),
    classes: z
        .array(z
            .string()
            .min(1)
            .transform(v => v.toLowerCase()))
        .min(1, "Please select atleast one class"),
    deadlineDate: z
        .string()
        .refine((date) => new Date(date) >= new Date(), {
            message: "Deadline date must be in the future",
        }),
})

export const addAssignmentSchema = assignmentSchema
export const editAssignmentSchema = assignmentSchema.extend({
    id: z.string().min(1, "Assignment ID is required"),
})


// Form Schema for adding and editing an announcementSchema
const announcementSchema = z.object({
    name: z
        .string()
        .min(1, "Announcement name is required")
        .transform(v => v.toLowerCase()),
    audienceType: z
        .string()
        .min(1, "Please select a audience type")
        .transform(v => v.toLowerCase()),
    group: z
        .array(z
            .string()
            .transform(v => v.toLowerCase()))
        .optional(),
    date: z
        .string()
        .min(1, "Please select a date"),
    time: z
        .string()
        .min(1, "Please assign time"),
    priority: z
        .string()
        .min(1, "Choose a priority")
        .transform(v => v.toLowerCase()),
})
    .superRefine((data, ctx) => {
        if (data.audienceType === "roles") {
            if (!data.group || data.group.length === 0) {
                ctx.addIssue({
                    path: ["group"],
                    message: "Please select at least one role",
                    code: "custom",
                })
            }
        }

        try {
            const now = new Date();
            const dateTimeString = data.time
                ? `${data.date}T${data.time}`
                : `${data.date}T23:59`;

            const selected = new Date(dateTimeString);
            if (isNaN(selected.getTime())) {
                ctx.addIssue({
                    path: data.time ? ["time"] : ["date"],
                    message: "Invalid date or time",
                    code: "custom",
                })
                return;
            }

            if (selected < now) {
                ctx.addIssue({
                    path: data.time ? ["time"] : ["date"],
                    message: "Date and time must be in the future",
                    code: "custom",
                })
            }
        } catch {
            ctx.addIssue({
                path: data.time ? ["time"] : ["date"],
                message: "Invalid date or time",
                code: "custom",
            })
        }
    })

export const addAnnouncementSchema = announcementSchema
export const editAnnouncementSchema = announcementSchema.safeExtend({
    id: z.string().min(1, "Announcement ID is required"),
})

// Form Schema for sending a message
export const sendMessageSchema = z.object({
    title: z
        .string()
        .min(1, "Message title is required"),
    category: z
        .string()
        .min(1, "Please select a category"),
    recipient: z
        .array(z
            .string()
            .min(1))
        .min(1, "Please select a recipient"),
    body: z
        .string()
        .min(1, "Please enter a message"),

})

// Form Schema for uploading a resource
export const uploadResourceSchema = z.object({
    name: z
        .string()
        .min(1, "Resource name is required")
        .transform(v => v.toLowerCase()),
    type: z
        .string()
        .min(1, "Please select the type of resource")
        .transform(v => v.toLowerCase()),
    resource: z
        .instanceof(File)
        .nullable()
        .superRefine((file, ctx) => {
            if (!file) {
                ctx.addIssue({
                    code: "custom",
                    message: "Receipt is required"
                });
                return;
            }

            if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
                ctx.addIssue({
                    code: "custom",
                    message: "Only PDF or image files are allowed"
                });
            }

            if (file.size > 5 * 1024 * 1024) {
                ctx.addIssue({
                    code: "custom",
                    message: "File must be less than 5MB"
                })
            }
        })
})

// Form Schema for uploading a finance record
export const uploadFinanceRecordSchema = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("salary"),
        category: z.string().min(1, "Category is required"),
        name: z.string().min(2, "Staff name is required"),
        amount: z.string().min(1, "Salary amount is required"),
        date: z.string().min(1, "Payment date is required"),
    }),
    z.object({
        type: z.literal("expense"),
        name: z.string().min(2, "Expense name is required"),
        amount: z.string().min(1, "Expense amount is required"),
        date: z.string().min(1, "Expense date is required"),
        receipt: z
            .instanceof(File)
            .nullable()
            .refine((file) => file !== null, "Expense receipt is required"),
    }),
    z.object({
        type: z.literal("fee"),
        class: z.string().min(2, "Student's class is required"),
        name: z.string().min(2, "Student's name is required"),
        amount: z.string().min(1, "Fee amount is required"),
        date: z.string().min(1, "Payment date is required"),
        receipt: z
            .instanceof(File)
            .nullable()
            .refine((file) => file !== null, "Payment Receipt is required"),
    })
])

// Form Schema for updating user profile
export const userProfileSchema = z.object({
    name: z
        .string()
        .min(1, "Name should be at least 3 characters")
        .transform(v => v.toLowerCase()),
    email: z
        .email()
        .min(1, "Please enter a valid email address")
        .transform(v => v.toLowerCase()),
    phone: z
        .string()
        .nullable()
        .optional(),
    gender: z
        .enum(["male", "female"])
        .optional(),
    photo: z
        .instanceof(File)
        .nullable()
        .optional(),
})

// Form Schema for updating notifications preferences
export const notificationsSchema = z.object({
    emailNotifications: z
        .boolean(),
    pushNotifications: z
        .boolean()
})

// Form Schema for updating system preferences
export const systemPreferenceSchema = z.object({
    language: z
        .string()
        .min(1, "Please select a language")
        .transform(v => v.toLowerCase()),
    timezone: z
        .string()
        .min(1, "Please select a timezone"),
})

// Form Schema for updating user password
export const updatePasswordSchema = z.object({
    currentPassword: z
        .string()
        .min(6, "Password must be atleast 6 characters"),
    newPassword: z
        .string()
        .min(6, "Password must be atleast 6 characters"),
    confirmPassword: z
        .string()
        .min(6, "Please confirm your new password"),
    revokeOtherSessions: z
        .boolean(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

// Form Schema for two-factor authentication
export const twoFactorAuthSchema = z.object({
    password: z.string().min(1, "Password is required"),
})

export const addSubjectSchema = z.object({
    name: z
        .string()
        .min(1, "Subject name is required")
        .transform(v => v.toLowerCase()),
    departmentId: z
        .string()
        .min(1, "Please select a department"),
    classes: z
        .array(z.string())
        .min(1, "Please select at least one class"),
    teachers: z
        .array(z.string())
        .min(1, "Please select at least one teacher"),
});

export const editSubjectSchema = z.object({
    id: z.string().min(1, "Subject ID is required"),
    name: z
        .string()
        .min(1, "Subject name is required")
        .transform(v => v.toLowerCase()),
    departmentId: z
        .string()
        .min(1, "Please select a department"),
    classes: z
        .array(z.string())
        .min(1, "Please select at least one class"),
    teachers: z
        .array(z.string())
        .min(1, "Please select at least one teacher"),
});