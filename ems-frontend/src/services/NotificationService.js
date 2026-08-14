import apiClient from "./apiClient";

const NOTIFICATIONS_PATH = "/notifications";

export function listNotifications() {
  return apiClient.get(NOTIFICATIONS_PATH).then((res) => res.data);
}

export function markNotificationRead(id) {
  return apiClient.patch(`${NOTIFICATIONS_PATH}/${id}/read`).then(() => listNotifications());
}

export function markAllNotificationsRead() {
  return apiClient.patch(`${NOTIFICATIONS_PATH}/mark-all-read`).then(() => listNotifications());
}

export function clearAllNotifications() {
  return apiClient.delete(NOTIFICATIONS_PATH).then(() => []);
}

// Backend sends an ISO timestamp (createdAt); the UI wants "2 hours ago".
export function formatRelativeTime(isoString) {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}