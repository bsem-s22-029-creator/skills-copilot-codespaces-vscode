import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ isPublic: z.boolean() });

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.username) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });

  const user = await prisma.user.updateMany({
    where: { username: session.username },
    data: { isPublic: parsed.data.isPublic },
  });

  return NextResponse.json({ success: true, updated: user.count });
}
