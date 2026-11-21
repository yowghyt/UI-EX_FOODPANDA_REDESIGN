import type { NextRequest } from "next/server";
import { MAX_BUDGET } from "@/lib/budget";
import { findWithinBudget } from "@/lib/data";

// GET /api/budget?amount=250&includeFee=1
// Returns the meals and restaurants that fit the budget, cheapest first.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const amount = Number(params.get("amount"));

  if (!Number.isInteger(amount) || amount <= 0 || amount > MAX_BUDGET) {
    return Response.json(
      { error: `amount must be a whole number from 1 to ${MAX_BUDGET}` },
      { status: 400 },
    );
  }

  const results = await findWithinBudget({
    budget: amount,
    includeDeliveryFee: params.get("includeFee") !== "0",
  });
  return Response.json(results);
}
