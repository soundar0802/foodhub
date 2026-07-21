import { useEffect, useState } from 'react';
import { WeeklyHours, OpenStatus, getOpenStatus } from '../utils/time';

const RECHECK_INTERVAL_MS = 60_000;

/** Live open/closed status for the given weekly hours, based on the current time in the UK. */
export function useRestaurantOpenStatus(hours: WeeklyHours): OpenStatus {
  const [status, setStatus] = useState<OpenStatus>(() => getOpenStatus(hours));

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(hours));
    update();
    const interval = setInterval(update, RECHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [hours]);

  return status;
}
