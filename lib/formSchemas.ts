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
        .default("admin")
        .transform(v => v.toLowerCase()),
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

export const AddUserSchema = z.object({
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
    phone: z
        .string()
        .min(1, "Phone number must be at least 1 characters")
    ,
    organizationId: z
        .string()
        .min(1, "Please select an Organization")
    ,
    user_role: z
        .enum(["admin", "teacher", "parent", "accountant", "secretary"])
});

// Form schema for each step in student registration and editing
export const personalInfoSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    gender: z
        .enum(["male", "female"]),
    dateOfBirth: z
        .string()
        .min(1, "Please choose a date of birth"),
    image: z
        .instanceof(File, {message: "Please upload a photo"}),
});

export const addressSchema = z.object({
    address: z
        .string()
        .min(5, "Address must be at least 5 characters")
        .transform(v => v.toLowerCase()),
    city: z
        .string()
        .min(2, "City must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    zipCode: z
        .string()
        .min(5, "Zip code must be at least 5 characters"),
});

export const guardian1Schema = z.object({
    guardian1name: z
        .string()
        .min(2, "First name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    guardian1phone: z
        .string()
        .min(10, "Phone Number must have 10 digits")
        .max(10, "Phone Number must have 10 digits"),
    guardian1email: z
        .email("Please enter a valid email address")
        .transform(v => v.toLowerCase()),
    guardian1nida: z
        .string()
        .min(1, "Please provide a National ID (NIDA)"),
    guardian1relationship: z
        .string()
        .min(1, "Please choose a relationship")
        .transform(v => v.toLowerCase()),
    guardian1address: z
        .string()
        .min(5, "Address must be at least 5 characters")
        .transform(v => v.toLowerCase()),
});

export const guardian2Schema = z.object({
    guardian2name: z
        .string()
        .min(2, "First name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    guardian2phone: z
        .string()
        .min(10, "Phone Number must have 10 digits")
        .max(10, "Phone Number must have 10 digits"),
    guardian2email: z
        .email("Please enter a valid email address")
        .transform(v => v.toLowerCase()),
    guardian2nida: z
        .string()
        .min(1, "Please provide a National ID (NIDA)"),
    guardian2relationship: z
        .string()
        .min(1, "Please choose a relationship")
        .transform(v => v.toLowerCase()),
    guardian2address: z
        .string()
        .min(5, "Address must be at least 5 characters")
        .transform(v => v.toLowerCase()),
});

export const schoolInfoSchema = z.object({
    admissionNumber: z
        .string()
        .min(3, "Username must be at least 3 characters"),
    enrollmentDate: z
        .string()
        .min(1, "Please choose an enrollment date"),
    class: z
        .string()
        .min(1, "Please choose a class")
        .transform(v => v.toLowerCase()),
    classTeacher: z
        .string()
        .optional()
        .transform(v => v?.toLowerCase()),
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
            z.instanceof(File),
            z.string(),
            z.null()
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
        .enum(["active", "suspended", "expelled", "inActive"])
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
                    path: [i, "min"],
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
                    path: [i, "grade"],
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
            if (curr.minScore <= prev.maxScore) {
                ctx.addIssue({
                    path: [curr.index, "min"],
                    message: `Overlaps with grade ${prev.letterGrade}`,
                    code: "custom"
                });
            }
        }

    })


// Form schema for each step in teacher registration and editing
export const addTeacherSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    email: z
        .email("Invalid email address")
        .transform(v => v.toLowerCase()),
    gender: z
        .enum(["male", "female"])
        .optional(),
    nida: z
        .string()
        .min(1, "Please provide a National Identification Number"),
    phone: z
        .string()
        .min(1, "Please provide a valid phone number"),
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
        .min(10, "Phone number must be at least 10 characters"),
    gender: z
        .enum(["male", "female"])
        .optional(),
    nida: z.string()
        .min(1, "Please provide a National Identification Number"),
    dateOfBirth: z
        .string()
        .min(1, "Please choose a date of birth"),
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
    image: z
        .union([
            z.instanceof(File),
            z.string(),
            z.null()
        ])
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
        .enum(["active", "suspended", "inActive"])
});


// Form Schema for adding and editing a class
export const classBaseSchema = z.object({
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

export const addClassSchema = classBaseSchema;
export const editClassSchema = classBaseSchema;


// Form Schema for adding and editing a department
export const addDepartmentSchema = z.object({
    name: z
        .string()
        .min(2, "Department name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    head: z
        .string()
        .min(2, "Head of department must be at least 2 characters")
        .transform(v => v.toLowerCase()),
});

export const editDepartmentSchema = z.object({
    id: z
        .string()
        .min(1, "Department ID is required"),
    name: z
        .string()
        .min(2, "Department name must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    head: z
        .string()
        .min(2, "Head of department must be at least 2 characters")
        .transform(v => v.toLowerCase()),
});


// Form Schema for adding and editing a schedule
const attendanceStatusEnum = z.enum(["present", "absent"])

export const addAttendanceSchema = z.object({
    class: z
        .string()
        .min(1, "Class name must be at least 1 characters")
        .transform(v => v.toLowerCase()),
    attendance: z.record(
        z.string(),
        attendanceStatusEnum,
    ).refine(
        (value) => Object.keys(value).length > 0,
        "Attendance map cannot be empty"
    ),
    notes: z.record(
        z.string(),
        z.string().optional().nullable()
    )
});

export const editAttendanceSchema = z.object({
    id: z
        .string()
        .min(1, "Attendance ID is required"),
    class: z
        .string()
        .min(1, "Class name must be at least 1 character")
        .transform(v => v.toLowerCase()),
    attendance: z.record(
        z.string(),
        attendanceStatusEnum,
    ).refine(
        (value) => Object.keys(value).length > 0,
        "Attendance map cannot be empty"
    ),
    notes: z.record(
        z.string(),
        z.string().optional().nullable()
    )
});


// Form Schema for adding and editing an exam
export const addExamSchema = z.object({
    type: z
        .string()
        .min(2, "Type must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    class: z
        .array(z
            .string()
            .min(1)
            .transform(v => v.toLowerCase()))
        .min(1, "Please select atleast one class"),
    date: z
        .string()
        .min(1, "Please select a date"),
    status: z
        .enum(["upcoming", "in progress"])
});

export const editExamSchema = z.object({
    id: z
        .string()
        .min(1, "Exam ID is required"),
    type: z
        .string()
        .min(2, "Type must be at least 2 characters")
        .transform(v => v.toLowerCase()),
    class: z
        .array(z
            .string()
            .min(1)
            .transform(v => v.toLowerCase()))
        .min(1, "Please select at least one class"),
    date: z
        .string()
        .min(1, "Please select a date"),
    status: z
        .enum(["upcoming", "in progress"])
});


// Excel file will contain, class name, average grade, average score, all students with their subjects and
// respective marks
export const uploadResultSchema = z.object({
    exam: z
        .string()
        .min(1., "Exam must be atleast 1 characters")
        .transform(v => v.toLowerCase()),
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
export const addScheduleSchema = z.object({
    class: z
        .string()
        .min(1, "Please select a class")
        .transform(v => v.toLowerCase()),
    startTime: z
        .string()
        .min(1, "Please select a start time"),
    endTime: z
        .string()
        .min(1, "Please select an end time"),
    monday: z
        .string()
        .min(1, "Please select a subject for Monday")
        .transform(v => v.toLowerCase()),
    tuesday: z
        .string()
        .min(1, "Please select a subject for Tuesday")
        .transform(v => v.toLowerCase()),
    wednesday: z
        .string()
        .min(1, "Please select a subject for Wednesday")
        .transform(v => v.toLowerCase()),
    thursday: z
        .string()
        .min(1, "Please select a subject for Thursday")
        .transform(v => v.toLowerCase()),
    friday: z
        .string()
        .min(1, "Please select a subject for Friday")
        .transform(v => v.toLowerCase()),
}).refine((data) => {
    // Validate that end time is after start time
    const [startHours, startMinutes] = data.startTime.split(':').map(Number);
    const [endHours, endMinutes] = data.endTime.split(':').map(Number);
    const startTotal = startHours * 60 + startMinutes;
    const endTotal = endHours * 60 + endMinutes;
    return endTotal > startTotal;
}, {
    message: "End time must be after start time",
    path: ["endTime"],
});

export const editScheduleSchema = z.object({
    id: z
        .string()
        .min(1, "Schedule ID is required"),
    class: z
        .string()
        .min(1, "Please select a class")
        .transform(v => v.toLowerCase()),
    startTime: z
        .string()
        .min(1, "Please select a start time"),
    endTime: z
        .string()
        .min(1, "Please select an end time"),
    monday: z
        .string()
        .min(1, "Please select a subject for Monday")
        .transform(v => v.toLowerCase()),
    tuesday: z
        .string()
        .min(1, "Please select a subject for Tuesday")
        .transform(v => v.toLowerCase()),
    wednesday: z
        .string()
        .min(1, "Please select a subject for Wednesday")
        .transform(v => v.toLowerCase()),
    thursday: z
        .string()
        .min(1, "Please select a subject for Thursday")
        .transform(v => v.toLowerCase()),
    friday: z
        .string()
        .min(1, "Please select a subject for Friday")
        .transform(v => v.toLowerCase()),
}).refine((data) => {
    // Validate that end time is after start time
    const [startHours, startMinutes] = data.startTime.split(':').map(Number);
    const [endHours, endMinutes] = data.endTime.split(':').map(Number);
    const startTotal = startHours * 60 + startMinutes;
    const endTotal = endHours * 60 + endMinutes;
    return endTotal > startTotal;
}, {
    message: "End time must be after start time",
    path: ["endTime"],
});


// Form Schema for adding and editing an assignment
export const addAssignmentSchema = z.object({
    name: z
        .string()
        .min(1, "Assignment name is required")
        .transform(v => v.toLowerCase()),
    class: z
        .array(z
            .string()
            .min(1)
            .transform(v => v.toLowerCase()))
        .min(1, "Please select atleast one class"),
    date: z
        .string()
        .min(1, "Please select a date"),
})

export const editAssignmentSchema = z.object({
    name: z
        .string()
        .min(1, "Assignment name is required")
        .transform(v => v.toLowerCase()),
    class: z
        .array(z
            .string()
            .min(1)
            .transform(v => v.toLowerCase()))
        .min(1, "Please select atleast one class"),
    date: z
        .string()
        .min(1, "Please select a date"),
})


// Form Schema for adding and editing an announcementSchema
export const addAnnouncementSchema = z.object({
    name: z
        .string()
        .min(1, "Announcement name is required")
        .transform(v => v.toLowerCase()),
    category: z
        .string()
        .min(1, "Please select a category")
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
        .optional(),
    priority: z
        .string()
        .min(1, "Choose a priority")
        .transform(v => v.toLowerCase()),
})
    .superRefine((data, ctx) => {
        if (data.category === "roles") {
            if (!data.group || data.group.length === 0) {
                ctx.addIssue({
                    path: ["group"],
                    message: "Please select at least one role",
                    code: "custom",
                })
            }
        }
    })

export const editAnnouncementSchema = z.object({
    name: z
        .string()
        .min(1, "Announcement name is required")
        .transform(v => v.toLowerCase()),
    category: z
        .string()
        .min(1, "Please select a category")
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
        .optional(),
    priority: z
        .string()
        .min(1, "Choose a priority")
        .transform(v => v.toLowerCase()),
})
    .superRefine((data, ctx) => {
        if (data.category === "roles") {
            if (!data.group || data.group.length === 0) {
                ctx.addIssue({
                    path: ["group"],
                    message: "Please select at least one role",
                    code: "custom",
                })
            }
        }
    })


// Form Schema for sending a message
export const sendMessageSchema = z.object({
    title: z
        .string()
        .min(1, "Message title is required")
        .transform(v => v.toLowerCase()),
    category: z
        .string()
        .min(1, "Please select a category")
        .transform(v => v.toLowerCase()),
    recipient: z
        .array(z
            .string()
            .min(1)
            .transform(v => v.toLowerCase()))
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
        .refine((file) => file !== null, "Resource file is required"),
})

// Form Schema for uploading a finance record
export const uploadFinanceRecordSchema = z.object({
    type: z
        .string()
        .min(1, "Please select record type")
        .transform(v => v.toLowerCase()),
    name: z
        .string()
        .min(2, "Record name should have atleast 2 characters")
        .transform(v => v.toLowerCase()),
    class: z
        .string()
        .min(2, "Please select a class")
        .transform(v => v.toLowerCase()),
    amount: z
        .string()
        .min(1, "Enter amount"),
    date: z
        .string()
        .min(1, "Please select a date"),
    category: z
        .string()
        .optional()
        .transform(v => v?.toLowerCase()),
    status: z
        .enum(["paid", "not paid"])
})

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