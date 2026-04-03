import { seedTransactions } from "@/lib/mockData";
import { Transaction } from "@/types/finance";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchTransactions(): Promise<Transaction[]> {
  await delay(900);
  return seedTransactions;
}
