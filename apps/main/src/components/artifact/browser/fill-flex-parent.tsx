import mergeRefs from '@llml/ui/lib/utils';
import React, { type ReactElement } from 'react';
import useResizeObserver from 'use-resize-observer';

type Props = {
  className?: string;
  children: (dimens: { width: number; height: number }) => ReactElement;
};

const style = {
  flex: 1,
  width: '100%',
  height: '100%',
  minHeight: 0,
  minWidth: 0,
};

export const FillFlexParent = React.forwardRef(function FillFlexParent(
  props: Props,
  forwardRef,
) {
  const { ref, width, height } = useResizeObserver();
  return (
    <div
      style={style}
      ref={mergeRefs(ref, forwardRef)}
      className={props.className}
    >
      {width && height ? props.children({ width, height }) : null}
    </div>
  );
});
