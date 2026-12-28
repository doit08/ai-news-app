import { clerkClient } from "@clerk/nextjs/server";

// 관리자 이메일 목록 (Clerk 계정의 이메일)
const adminEmails = ["kyunghee.ko@gmail.com"];

// 관리자 Clerk 사용자 ID 목록 (환경 변수 ADMIN_USER_IDS, 쉼표로 구분, 선택 사항)
function getAdminUserIds() {
  return (process.env.ADMIN_USER_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

// 관리자 여부를 확인한다. 사용자 ID 목록에 있거나, 인증된 기본 이메일이 관리자 이메일이면 관리자다.
export async function isAdmin(userId) {
  if (!userId) return false;
  if (getAdminUserIds().includes(userId)) return true;

  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const primary = user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId);
    // 인증이 끝난 이메일만 인정한다
    if (!primary || primary.verification?.status !== "verified") return false;
    return adminEmails.includes(primary.emailAddress.toLowerCase());
  } catch (error) {
    // 확인에 실패하면 안전하게 관리자가 아닌 것으로 처리한다
    console.error("관리자 여부를 확인하지 못했습니다.", error);
    return false;
  }
}
