# AI Home Interface - Quick Start Guide

## 🚀 Getting Started

Your AI-native home page is ready! Here's how to see it in action.

## Step 1: Install Dependencies

First, install the new dependencies added to `package.json`:

```bash
cd certain-os
pnpm install
```

**If you encounter a pnpm store error**, run:
```bash
pnpm config set store-dir ~/Library/pnpm/store/v10 --global
pnpm install
```

## Step 2: Start Development Server

```bash
pnpm dev
```

Navigate to: `http://localhost:3000`

## Step 3: Explore the Interface

### Landing View
You'll see:
- **Greeting**: "Hey Alex, How can I help you today?"
- **Three Action Cards**:
  1. Generate Report 📊
  2. Recap The Week 📅
  3. Research Account 🔍
- **Input Field**: Quick prompt input at the bottom

### Chat View
Click any action card or the input field to enter chat mode:
- **Thinking Process**: Watch the AI simulate its reasoning
- **Progress Bar**: Shows current step (e.g., "Step 3 of 5")
- **Account Selector**: Choose which account to work with
- **Multi-line Input**: 
  - Press `Enter` to submit
  - Press `Shift+Enter` for new line

## What Works Now

✅ **UI/UX Complete**
- Beautiful, clean interface
- Smooth animations
- Dark mode support
- Responsive design
- Action cards
- Mock AI processing

✅ **Interactions**
- Click actions
- Type messages
- See simulated thinking steps
- Progress tracking
- Account selection

## What's Next (For Real AI)

The interface currently uses **mock data** to simulate AI processing. To enable real AI:

1. **Set up environment variables**:
```bash
# Add to .env.local
GOOGLE_AI_API_KEY=your_api_key_here
```

2. **Create API route** at `src/app/api/assistant/route.ts`
3. **Integrate assistant-ui** hooks in `ai-chat-interface.tsx`
4. **Implement tool calling** for actions

See `AI_HOME_IMPLEMENTATION_SUMMARY.md` for detailed integration steps.

## Testing the Interface

### Test Scenario 1: Action Cards
1. Click "Generate Report"
2. Watch the chat interface appear
3. See the thinking process animation
4. Observe the progress bar

### Test Scenario 2: Direct Input
1. Click the input field at the bottom
2. Type: "Give me the key players for Rox Data Corp"
3. Press Enter
4. Watch the simulated AI processing

### Test Scenario 3: Account Selection
1. Enter chat mode
2. Click the account dropdown
3. Select different accounts
4. See the selection update

## Keyboard Shortcuts

- `Enter` - Submit message
- `Shift+Enter` - New line in message
- `Esc` - (Future) Close chat
- `Tab` - Navigate between elements

## Design Features

### Animations
- **Fade-in**: All elements fade in smoothly
- **Slide-in**: Cards slide up from bottom
- **Hover effects**: Cards lift on hover
- **Progress bar**: Smooth animation

### Color Scheme
Uses Certain AI design tokens:
- Primary color for accents
- Card backgrounds for content
- Muted colors for secondary text
- Proper contrast in dark mode

### Responsive Breakpoints
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3 columns

## Customization

### Change Action Cards
Edit `src/app/_components/ai-home/ai-home-dashboard.tsx`:

```tsx
<ActionCard
  title="Your Action"
  icon={<YourIcon className="h-8 w-8 text-primary" />}
  onClick={() => handleActionClick("your-action")}
/>
```

### Modify Thinking Steps
Edit `src/app/_components/ai-home/ai-chat-interface.tsx`:

```tsx
const steps: ThinkingStep[] = [
  { id: "1", title: "Your custom step", status: "pending" },
  // Add more steps
];
```

### Add Accounts
Edit `src/app/_components/ai-home/account-selector.tsx`:

```tsx
const SAMPLE_ACCOUNTS = [
  { id: "1", name: "Your Account", icon: "🏢" },
  // Add more accounts
];
```

## Troubleshooting

### Issue: Page shows old dashboard
**Solution**: Hard refresh the browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Issue: Animations not smooth
**Solution**: Check browser hardware acceleration is enabled

### Issue: Dark mode not working
**Solution**: The interface respects system dark mode settings

### Issue: Dependencies won't install
**Solution**: 
```bash
# Clear pnpm cache
pnpm store prune
# Reinstall
pnpm install
```

## File Structure

```
certain-os/
├── src/
│   └── app/
│       ├── (protected)/
│       │   ├── page.tsx              # ← Uses AIHomeDashboard
│       │   └── layout.tsx            # ← Updated
│       └── _components/
│           └── ai-home/              # ← New folder
│               ├── ai-home-dashboard.tsx
│               ├── ai-chat-interface.tsx
│               ├── action-card.tsx
│               ├── account-selector.tsx
│               ├── index.ts
│               └── README.md
├── AI_HOME_IMPLEMENTATION_SUMMARY.md # ← Detailed docs
├── AI_HOME_QUICKSTART.md            # ← This file
└── package.json                      # ← Updated dependencies
```

## Screenshots Reference

Your implementation matches these views:

### Landing View
- Hero section with greeting
- 3 action cards in a grid
- Input field at bottom
- Clean, minimal design

### Chat View (Processing)
- Header with back button
- Progress indicator (Step X of Y)
- Thinking steps with status icons:
  - ⭕ Pending (empty circle)
  - 🔄 In Progress (spinning loader)
  - ✅ Complete (green checkmark)
- Account selector
- Input field

## Performance Tips

- **Fast Load**: All components are client-side
- **Smooth Animations**: Uses CSS transforms
- **Efficient Re-renders**: State management optimized
- **Bundle Size**: Lightweight dependencies

## Accessibility

The interface includes:
- Keyboard navigation
- Focus states
- Color contrast
- Semantic HTML

## Need Help?

1. Check `AI_HOME_IMPLEMENTATION_SUMMARY.md` for detailed info
2. Read component docs in `src/app/_components/ai-home/README.md`
3. Visit [assistant-ui.com](https://www.assistant-ui.com/) for AI integration

## Next Steps

1. ✅ **Test the UI** - Explore all features
2. 🔄 **Gather Feedback** - Show to stakeholders
3. 🎯 **Plan AI Integration** - Decide on AI backend
4. 🚀 **Deploy** - Ready for production (UI only)

---

**Enjoy your new AI-native interface!** 🎉

