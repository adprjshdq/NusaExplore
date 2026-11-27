import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getCurrentUser,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { serializeUser } from "@/lib/serializers";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function PATCH(request: Request) {
  try {
    const current = await getCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name =
      body.name !== undefined ? String(body.name).trim() : current.name;
    const phone =
      body.phone !== undefined
        ? body.phone
          ? String(body.phone).trim()
          : null
        : current.phone;
    const avatarUrl =
      body.avatar_url !== undefined
        ? body.avatar_url
          ? String(body.avatar_url).trim()
          : null
        : current.avatar_url;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Nama minimal 2 karakter." },
        { status: 400 }
      );
    }

    const updateData: {
      name: string;
      phone: string | null;
      avatarUrl: string | null;
      passwordHash?: string;
    } = {
      name,
      phone,
      avatarUrl,
    };

    if (body.new_password) {
      const newPass = String(body.new_password);
      const currentPass = String(body.current_password ?? "");
      if (newPass.length < 6) {
        return NextResponse.json(
          { error: "Password baru minimal 6 karakter." },
          { status: 400 }
        );
      }
      const dbUser = await prisma.user.findUnique({
        where: { id: current.id },
      });
      if (!dbUser || !(await verifyPassword(currentPass, dbUser.passwordHash))) {
        return NextResponse.json(
          { error: "Password saat ini tidak sesuai." },
          { status: 400 }
        );
      }
      updateData.passwordHash = await hashPassword(newPass);
    }

    const updated = await prisma.user.update({
      where: { id: current.id },
      data: updateData,
    });

    await setSessionCookie({
      sub: updated.id,
      email: updated.email,
      role: updated.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      name: updated.name,
    });

    return NextResponse.json({ user: serializeUser(updated) });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
