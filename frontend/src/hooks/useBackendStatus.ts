import { useCallback, useState } from 'react';
import { ApiError } from '../api/client';

/**
 * Trạng thái kết nối backend dùng chung cho trang chủ:
 * - backendDown: hiện banner cảnh báo khi API không kết nối được.
 * - usingFallback: đang hiển thị dữ liệu dự phòng trong data/fallback.ts.
 */
export function useBackendStatus() {
  const [backendDown, setBackendDown] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  const markDown = useCallback((useFallback: boolean) => {
    setBackendDown(true);
    setUsingFallback(useFallback);
  }, []);

  const markUp = useCallback(() => {
    setBackendDown(false);
    setUsingFallback(false);
  }, []);

  /** Trả true nếu lỗi là "không kết nối được máy chủ" (status 0). */
  const isConnectionError = useCallback((err: unknown): boolean => {
    return err instanceof ApiError && err.status === 0;
  }, []);

  return { backendDown, usingFallback, markDown, markUp, isConnectionError };
}
