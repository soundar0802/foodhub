import React, { useEffect, useRef } from 'react';
import { Platform, ScrollView, ScrollViewProps } from 'react-native';

export type HorizontalDragScrollViewProps = ScrollViewProps;

interface PointerEventLike {
  clientX: number;
}

interface MouseEventLike {
  stopPropagation: () => void;
  preventDefault: () => void;
}

// This project's tsconfig has no "dom" lib (native RN doesn't have `window`),
// so declare only the shape this effect needs instead of pulling in the DOM lib.
interface ScrollableNode {
  scrollLeft: number;
  style: { cursor: string };
  addEventListener: (type: string, listener: (event: never) => void, useCapture?: boolean) => void;
  removeEventListener: (type: string, listener: (event: never) => void, useCapture?: boolean) => void;
}

declare const window:
  | undefined
  | {
      addEventListener: (type: string, listener: (event: never) => void) => void;
      removeEventListener: (type: string, listener: (event: never) => void) => void;
    };

/**
 * A horizontal ScrollView that also supports click-and-drag scrolling with a
 * mouse on web, where there's no trackpad/touch gesture to scroll it otherwise.
 * Native platforms are untouched — they already scroll via touch.
 */
const HorizontalDragScrollView: React.FC<HorizontalDragScrollViewProps> = ({ children, ...props }) => {
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const node = scrollRef.current as unknown as ScrollableNode | null;
    if (!node) return;

    let isPointerDown = false;
    let dragged = false;
    let startX = 0;
    let startScrollLeft = 0;

    const onPointerDown = (event: PointerEventLike) => {
      isPointerDown = true;
      dragged = false;
      startX = event.clientX;
      startScrollLeft = node.scrollLeft;
      node.style.cursor = 'grabbing';
    };

    const onPointerMove = (event: PointerEventLike) => {
      if (!isPointerDown) return;
      const delta = event.clientX - startX;
      if (Math.abs(delta) > 3) dragged = true;
      node.scrollLeft = startScrollLeft - delta;
    };

    const endDrag = () => {
      isPointerDown = false;
      node.style.cursor = 'grab';
    };

    const suppressClickAfterDrag = (event: MouseEventLike) => {
      if (dragged) {
        event.stopPropagation();
        event.preventDefault();
      }
    };

    node.style.cursor = 'grab';
    node.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    node.addEventListener('click', suppressClickAfterDrag, true);

    return () => {
      node.removeEventListener('pointerdown', onPointerDown);
      window?.removeEventListener('pointermove', onPointerMove);
      window?.removeEventListener('pointerup', endDrag);
      node.removeEventListener('click', suppressClickAfterDrag, true);
    };
  }, []);

  return (
    <ScrollView ref={scrollRef} horizontal {...props}>
      {children}
    </ScrollView>
  );
};

export default HorizontalDragScrollView;
