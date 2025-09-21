import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { reports } from "@/lib/db/schema";

// Create a Neon connection
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

// GET /api/reports
export async function GET() {
  try {
    // Fetch all reports
    const allReports = await db.select().from(reports);
    
    // Return JSON response
    return NextResponse.json(allReports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}
