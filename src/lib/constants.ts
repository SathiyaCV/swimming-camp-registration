export const CATEGORIES = {
  kids: { label: "Kids", fee: 3000, minAge: 4, maxAge: 7 },
  learn_to_swim: { label: "Learn to Swim", fee: 3500, minAge: 7, maxAge: null },
  advanced: { label: "Advanced", fee: 4500, minAge: 7, maxAge: null },
} as const;

export type Category = keyof typeof CATEGORIES;

export const CAMP_MONTHS = ["april", "may"] as const;
export type CampMonth = (typeof CAMP_MONTHS)[number];

export const TIME_SLOTS = [
  "07:00 AM",
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number];

export const MAX_STUDENTS_PER_SLOT = 10;
export const EXISTING_STUDENT_DISCOUNT = 0.05;
