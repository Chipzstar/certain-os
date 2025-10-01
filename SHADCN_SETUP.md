# shadcn/ui Setup for CertainOS

## Overview
This document outlines the shadcn/ui setup and component usage in the CertainOS dashboard.

## Installation

shadcn/ui has been configured with the following settings:

```json
{
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "~/components",
    "utils": "~/lib/utils",
    "ui": "~/components/ui",
    "lib": "~/lib",
    "hooks": "~/hooks"
  }
}
```

## Installed Components

The following shadcn/ui components have been added:

- **Card** (`~/components/ui/card.tsx`) - Card container with Header, Title, Description, Content, and Footer sub-components
- **Badge** (`~/components/ui/badge.tsx`) - Status badges with custom variants
- **Table** (`~/components/ui/table.tsx`) - Table component for data display
- **Button** (`~/components/ui/button.tsx`) - Button component
- **Input** (`~/components/ui/input.tsx`) - Input fields
- **Select** (`~/components/ui/select.tsx`) - Select dropdown

## Custom Badge Variants

Additional badge variants have been added to match the dashboard design:

```typescript
variant: {
  default: "...",
  secondary: "...",
  destructive: "...",
  outline: "...",
  error: "bg-red-100 text-red-800 dark:bg-red-400/10 dark:text-red-400",
  warning: "bg-yellow-100 text-yellow-800 dark:bg-yellow-400/10 dark:text-yellow-500",
  success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-400",
  neutral: "bg-blue-100 text-blue-800 dark:bg-blue-400/10 dark:text-blue-400",
}
```

## CSS Variables

The `globals.css` file has been updated with shadcn/ui CSS variables for theming:

- Base colors (background, foreground, card, popover, etc.)
- Primary and secondary colors
- Muted and accent colors
- Destructive (error) colors
- Border, input, and ring colors
- Chart colors
- Border radius
- Dark mode variants

## Utilities

Two utility functions are available in `~/lib/utils.ts`:

- **`cn()`** - shadcn/ui convention for class merging (used by shadcn components)
- **`cx()`** - Tremor convention for class merging (used by chart components)

## Chart Components

The chart components (LineChart, BarChart) are custom Tremor-based components using Recharts, as shadcn/ui doesn't include chart components. These work seamlessly with the shadcn/ui design system.

## Usage Example

```tsx
import { Card } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";

function MyComponent() {
  return (
    <Card>
      <h3 className="mb-2 text-sm font-medium text-gray-500">
        Pipeline Quality Index
      </h3>
      <div className="mb-1 flex items-end justify-between">
        <span className="text-3xl font-bold text-gray-900">86</span>
        <Badge variant="success">+5 pts</Badge>
      </div>
    </Card>
  );
}
```

## Adding More Components

To add more shadcn/ui components:

```bash
pnpm dlx shadcn@latest add [component-name]
```

Example:
```bash
pnpm dlx shadcn@latest add dropdown-menu dialog toast
```

## Resources

- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [Radix UI Primitives](https://www.radix-ui.com/)

