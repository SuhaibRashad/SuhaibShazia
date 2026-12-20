
export interface ScheduleItem {
  time: string;
  activity: string;
  description?: string;
}

export const EVENT_ITINERARIES: Record<string, ScheduleItem[]> = {
  "Marriage Ceremony (Nikah)": [
    { time: "04:45 PM", activity: "Nikah Ceremony (Ijab & Qubool)", description: "Hajee Sir Ismail Sait Masjid, Fraser Town, Bengaluru" },
    { time: "05:30 PM", activity: "Khutbah & Dua", description: "Blessings and prayers for the newlyweds" },
    { time: "07:00 PM", activity: "Wedding Dinner", description: "CMA Mahal Banquet Hall (opp. Masjid), Fraser Town, Bengaluru" }
  ],
  "Valima Reception": [
    { time: "12:30 PM", activity: "Valima Reception & Lunch", description: "Jawhar Elite AR Tower, Periamet, Chennai" },
    { time: "01:00 PM", activity: "Couple Entry", description: "Grand entrance of Suhaib & Shazia" },
    { time: "01:30 PM", activity: "Meet & Greet & Feast", description: "Greeting the couple on stage & Valima lunch" }
  ]
};