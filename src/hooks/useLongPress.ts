import { useCallback, useMemo, useRef, useState } from "react";

const useLongPress = ( onLongPress: Function, onClear: Function, { shouldPreventDefault = true, delay = 300, el = '.recorder-btn' } = {} ) => {
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const [state, setState] = useState({
    startX: 0,
    startY: 0,
    endX: 0,
    endY: 0,
  })
  const elRef = useRef({
    height: 0,
    top: 0,
  })
  const timeout = useRef<NodeJS.Timeout>();
  const target = useRef<any>();

  const setElInfo = () => {
    const ele = document.querySelector(el)
    if (ele) {
      const client = ele.getBoundingClientRect()
      elRef.current.top = client.top
      elRef.current.height = client.height
    }
  }

  const start = useCallback((event: any) => {
    setElInfo()
    if (shouldPreventDefault && event.target) {
      if (event.hasOwnProperty('touches')) {
        event.target.addEventListener("touchend", preventDefault, { passive: false });
      }
      target.current = event.target;
    }
    if (event.clientX >= 0) {
      setState(prev => ({...prev, startX: event.clientX, startY: event.clientY, endX: 0, endY: 0 }))
    } else {
      const touch = event.touches[0]; 
      setState(prev => ({...prev, startX: touch.clientX, startY: touch.clientY, endX: 0, endY: 0 }))
    }
    
    timeout.current = setTimeout(() => {
      onLongPress(event);
      setLongPressTriggered(true);
    }, delay);
  }, [onLongPress, delay, shouldPreventDefault]);

  const clear = useCallback(() => {
    timeout.current && clearTimeout(timeout.current);
    if (shouldPreventDefault && target.current) {
      target.current.removeEventListener("touchend", preventDefault);
    }
    longPressTriggered && onClear()
    setLongPressTriggered(false);
    setState(prev => ({ ...prev, endX: 0, endY: 0, startX: 0, startY: 0 }))
  }, [shouldPreventDefault, onClear, longPressTriggered]);

  const move = useCallback((event: any) => {
    // console.log('move')
    let x =  event.clientX
    let y =  event.clientY
    if (event.hasOwnProperty('touches') && event.touches.length > 0) {
      const touch = event.touches[0]; 
      x = touch.clientX
      y = touch.clientY
    }
    setState(prev => ({...prev, endX: x, endY: y }))
  }, [state.startX, state.startY])
  const isCancel = useMemo(() => {
    if (state.endY === 0) {
      return false
    }
    if (state.endY >= elRef.current.top && state.endY <= elRef.current.height + elRef.current.top) {
      return false
    }
    return true
  }, [state.endY])

  return {
    event: {
      onMouseDown: (e: MouseEvent) => start(e),
      onMouseUp: () => clear(),
      onMouseLeave: () => clear(),
      onTouchStart: (e: TouchEvent) => start(e),
      onTouchMove: (e: any) => move(e),
      onTouchEnd: () => clear()
    },
    longPressTriggered,
    isCancel
  };
};

const preventDefault = (event: any) => {
  if (event.touches.length < 2 && event.preventDefault) {
    event.preventDefault();
  }
};

export default useLongPress;