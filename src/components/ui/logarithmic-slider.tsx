"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "~/lib/utils";

interface LogarithmicSliderProps
  extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  marks: Array<{ value: number; label?: string }>;
}

const LogarithmicSlider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  LogarithmicSliderProps
>(({ className, marks, value, onValueChange, ...props }, ref) => {
  // Convert linear position (0-100) to actual value based on marks
  const linearToValue = (linear: number): number => {
    // Find the two marks that the linear value falls between
    const segmentSize = 100 / (marks.length - 1);
    const segmentIndex = Math.floor(linear / segmentSize);
    const segmentProgress = (linear % segmentSize) / segmentSize;
    
    if (segmentIndex >= marks.length - 1) {
      return marks[marks.length - 1]!.value;
    }
    
    const lowerMark = marks[segmentIndex]!.value;
    const upperMark = marks[segmentIndex + 1]!.value;
    
    // Interpolate between the two marks
    return Math.round(lowerMark + (upperMark - lowerMark) * segmentProgress);
  };

  // Convert actual value to linear position (0-100)
  const valueToLinear = (val: number): number => {
    // Find which segment this value falls into
    for (let i = 0; i < marks.length - 1; i++) {
      const lowerMark = marks[i]!.value;
      const upperMark = marks[i + 1]!.value;
      
      if (val >= lowerMark && val <= upperMark) {
        const segmentSize = 100 / (marks.length - 1);
        const progress = (val - lowerMark) / (upperMark - lowerMark);
        return i * segmentSize + progress * segmentSize;
      }
    }
    
    return val <= marks[0]!.value ? 0 : 100;
  };

  const currentValue = value?.[0] ?? marks[0]!.value;
  const linearValue = valueToLinear(currentValue);

  const handleValueChange = (newLinearValue: number[]) => {
    const newValue = linearToValue(newLinearValue[0]!);
    onValueChange?.([newValue]);
  };

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      value={[linearValue]}
      onValueChange={handleValueChange}
      min={0}
      max={100}
      step={0.1}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="bg-muted relative grow overflow-hidden rounded-full data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {marks.map((mark, index) => {
        const position = (index / (marks.length - 1)) * 100;
        return (
          <div
            key={mark.value}
            className="absolute h-3 w-3 rounded-full bg-secondary"
            style={{ left: `calc(${position}% - 6px)` }}
          />
        );
      })}
      <SliderPrimitive.Thumb data-slot="slider-thumb" className="block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" />
    </SliderPrimitive.Root>
  );
});

LogarithmicSlider.displayName = "LogarithmicSlider";

export { LogarithmicSlider };

