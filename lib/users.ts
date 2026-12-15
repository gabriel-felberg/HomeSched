import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function getOrCreateAppUser() {
  const authUser = await getAuthenticatedUser();
  if (!authUser?.email || !authUser.id) return null;
  const metadataName = authUser.user_metadata?.full_name;
  const name = typeof metadataName === "string" && metadataName.trim()
    ? metadataName.trim()
    : authUser.email.split("@")[0];

  const byAuthId = await prisma.user.findUnique({ where: { authId: authUser.id } });
  if (byAuthId) return byAuthId.email.toLowerCase() === authUser.email.toLowerCase() ? byAuthId : null;

  const byEmail = await prisma.user.findFirst({
    where: { email: { equals: authUser.email, mode: "insensitive" } }
  });
  if (byEmail) {
    if (byEmail.authId && byEmail.authId !== authUser.id) return null;
    try {
      const claimed = await prisma.user.updateMany({
        where: { id: byEmail.id, authId: null },
        data: { authId: authUser.id, name }
      });
      if (claimed.count) return prisma.user.findUnique({ where: { authId: authUser.id } });
      return prisma.user.findUnique({ where: { authId: authUser.id } });
    } catch {
      return prisma.user.findUnique({ where: { authId: authUser.id } });
    }
  }

  try {
    return await prisma.user.create({ data: { authId: authUser.id, email: authUser.email, name } });
  } catch {
    return prisma.user.findUnique({ where: { authId: authUser.id } });
  }
}
