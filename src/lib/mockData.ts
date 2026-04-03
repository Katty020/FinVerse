import { subDays } from "date-fns";
import { Transaction } from "@/types/finance";

const base = new Date("2026-04-03T00:00:00Z");

export const seedTransactions: Transaction[] = [
  { id: "t1", date: subDays(base, 1).toISOString(), description: "Product Design Retainer", category: "Consulting", type: "income", amount: 4200 },
  { id: "t2", date: subDays(base, 2).toISOString(), description: "Office Rent", category: "Housing", type: "expense", amount: 1200 },
  { id: "t3", date: subDays(base, 3).toISOString(), description: "Cloud Hosting", category: "Software", type: "expense", amount: 260 },
  { id: "t4", date: subDays(base, 5).toISOString(), description: "Marketplace Sales", category: "Ecommerce", type: "income", amount: 1750 },
  { id: "t5", date: subDays(base, 6).toISOString(), description: "Team Lunch", category: "Food", type: "expense", amount: 86 },
  { id: "t6", date: subDays(base, 8).toISOString(), description: "Ad Campaign Refund", category: "Marketing", type: "income", amount: 380 },
  { id: "t7", date: subDays(base, 9).toISOString(), description: "Electricity Bill", category: "Utilities", type: "expense", amount: 145 },
  { id: "t8", date: subDays(base, 12).toISOString(), description: "Freelance Dev Project", category: "Consulting", type: "income", amount: 2400 },
  { id: "t9", date: subDays(base, 14).toISOString(), description: "UX Tool Subscription", category: "Software", type: "expense", amount: 49 },
  { id: "t10", date: subDays(base, 16).toISOString(), description: "Video Course Revenue", category: "Education", type: "income", amount: 990 },
  { id: "t11", date: subDays(base, 17).toISOString(), description: "Groceries", category: "Food", type: "expense", amount: 133 },
  { id: "t12", date: subDays(base, 19).toISOString(), description: "Gym Membership", category: "Health", type: "expense", amount: 60 },
  { id: "t13", date: subDays(base, 21).toISOString(), description: "Client Bonus", category: "Consulting", type: "income", amount: 1100 },
  { id: "t14", date: subDays(base, 24).toISOString(), description: "Home Internet", category: "Utilities", type: "expense", amount: 72 },
  { id: "t15", date: subDays(base, 26).toISOString(), description: "ETF Dividend", category: "Investments", type: "income", amount: 210 },
  { id: "t16", date: subDays(base, 29).toISOString(), description: "Flight Booking", category: "Travel", type: "expense", amount: 420 },
  { id: "t17", date: subDays(base, 33).toISOString(), description: "Template Pack Sales", category: "Ecommerce", type: "income", amount: 640 },
  { id: "t18", date: subDays(base, 36).toISOString(), description: "Co-working Space", category: "Housing", type: "expense", amount: 310 },
  { id: "t19", date: subDays(base, 41).toISOString(), description: "Brand Workshop", category: "Consulting", type: "income", amount: 1700 },
  { id: "t20", date: subDays(base, 45).toISOString(), description: "Insurance", category: "Utilities", type: "expense", amount: 95 },
  { id: "t21", date: subDays(base, 51).toISOString(), description: "Mobile App Revenue", category: "Products", type: "income", amount: 1320 },
  { id: "t22", date: subDays(base, 57).toISOString(), description: "Dining", category: "Food", type: "expense", amount: 88 },
  { id: "t23", date: subDays(base, 64).toISOString(), description: "Freelance Copywriting", category: "Consulting", type: "income", amount: 810 },
  { id: "t24", date: subDays(base, 70).toISOString(), description: "Laptop Repair", category: "Equipment", type: "expense", amount: 250 },
];

export const defaultBudgets: Record<string, number> = {
  Housing: 1600,
  Food: 500,
  Software: 350,
  Utilities: 300,
  Travel: 600,
  Health: 180,
  Equipment: 400,
};
