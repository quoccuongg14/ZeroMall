export const DEFAULT_VIETQR_EXPIRE_MINUTES = 15

export interface PaymentCountdownState {
  remainingMs: number
  isExpired: boolean
  isUrgent: boolean
  formatted: string
  deadlineMs: number | null
}

/**
 * Tính mốc thời gian hết hạn thanh toán VietQR theo `order.createdAt` (mặc định 15 phút).
 */
export function getOrderPaymentDeadline(
  createdAt?: string | Date | null,
  expireMinutes: number = DEFAULT_VIETQR_EXPIRE_MINUTES,
): number | null {
  if (!createdAt) return null
  const createdMs = new Date(createdAt).getTime()
  if (isNaN(createdMs)) return null
  return createdMs + expireMinutes * 60 * 1000
}

/**
 * Tính thời gian đếm ngược MM:SS từ deadlineMs hoặc createdAt.
 */
export function getPaymentCountdown(
  createdAt?: string | Date | null,
  nowMs: number = Date.now(),
  expireMinutes: number = DEFAULT_VIETQR_EXPIRE_MINUTES,
  explicitDeadlineMs?: number | null,
): PaymentCountdownState {
  const deadlineMs =
    typeof explicitDeadlineMs === 'number' && !isNaN(explicitDeadlineMs)
      ? explicitDeadlineMs
      : getOrderPaymentDeadline(createdAt, expireMinutes)

  if (deadlineMs === null) {
    return {
      remainingMs: 0,
      isExpired: false,
      isUrgent: false,
      formatted: `${String(expireMinutes).padStart(2, '0')}:00`,
      deadlineMs: null,
    }
  }

  const remainingMs = Math.max(0, deadlineMs - nowMs)
  const totalSeconds = Math.ceil(remainingMs / 1000)
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60

  return {
    remainingMs,
    isExpired: remainingMs <= 0,
    isUrgent: remainingMs > 0 && remainingMs <= 3 * 60 * 1000,
    formatted: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    deadlineMs,
  }
}
