// Tremor Card [v0.0.2]

import React from "react";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "~/lib/utils";

const cardVariants = tv({
  base: "relative w-full rounded-lg border p-6 shadow-sm",
  variants: {
    variant: {
      default: "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

interface CardProps
  extends React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof cardVariants> {}

const CustomCard = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, ...props }: CardProps, forwardedRef) => {
    return (
      <div
        ref={forwardedRef}
        className={cn(cardVariants({ variant }), className)}
        {...props}
      />
    );
  },
);

CustomCard.displayName = "CustomCard";

export { CustomCard, cardVariants, type CardProps };
