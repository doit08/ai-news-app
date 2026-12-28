// 관리자 Clerk 사용자 ID 목록 (환경 변수 ADMIN_USER_IDS, 쉼표로 구분)
function getAdminUserIds() {
  return (process.env.ADMIN_USER_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

// 관리자 여부를 확인한다. 목록이 비어 있으면 아무도 관리자가 아니다.
export function isAdmin(userId) {
  if (!userId) return false;
  return getAdminUserIds().includes(userId);
}
