import mergeRefs from '@llml/ui/lib/utils';
import { type ReactElement, forwardRef } from 'react';
import useResizeObserver from 'use-resize-observer';

type Props = {
  className?: string;
  defaultWidth?: number;
  defaultHeight?: number;
  children: (dimens: {
    width: number;
    height: number;
    minHeight: string;
    minWidth: string;
  }) => ReactElement;
};

const style = {
  flex: 1,
  width: '100%',
  height: '100%',
  minHeight: '0px',
  minWidth: '0px',
};

export const FillFlexParent = forwardRef(function FillFlexParent(
  props: Props,
  forwardRef,
) {
  const {
    ref,
    width = props.defaultWidth,
    height = props.defaultHeight,
  } = useResizeObserver();

  // Use default dimensions if provided and actual dimensions are not available yet
  const effectiveWidth = width ?? props.defaultWidth;
  const effectiveHeight = height ?? props.defaultHeight ?? 1000;

  return (
    <div
      suppressHydrationWarning
      style={style}
      ref={mergeRefs(ref, forwardRef)}
      className={props.className}
    >
      {effectiveWidth && effectiveHeight
        ? props.children({
            width: effectiveWidth,
            height: effectiveHeight,
            minHeight: '0px',
            minWidth: '0px',
          })
        : null}
    </div>
  );
});
