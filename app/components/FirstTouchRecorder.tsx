'use client';

import { useEffect } from 'react';
import { recordFirstTouch } from '@/lib/first-touch';

/**
 * Remembers how the visitor arrived in this tab, for the shop's order records
 * (see lib/first-touch.ts). Renders nothing, and reads only browser state, so
 * the prebuilt pages under the layout stay static.
 */
export function FirstTouchRecorder() {
  useEffect(() => {
    recordFirstTouch();
  }, []);
  return null;
}
