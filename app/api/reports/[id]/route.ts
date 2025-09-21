import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { reports } from "@/lib/db/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const reportId = Number(params.id);

  try {
    const body = await req.json();
    const { status } = body;

    await db
      .update(reports)
      .set({ status })
      .where(reports.id.eq(reportId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 });
  }
}
