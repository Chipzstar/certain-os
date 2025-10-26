# AI Home Interface

An AI-native home page interface for Business Development Managers (BDMs) to interact with AI agents and perform various tasks through a conversational interface.

## Components

### AIHomeDashboard
The main dashboard component that orchestrates the entire AI home experience.

**Features:**
- Welcome screen with greeting
- Action cards for quick tasks
- Smooth transitions between states
- Chat interface integration

### ActionCard
Individual action cards that represent different AI-powered tasks.

**Available Actions:**
1. **Generate Report** - Create comprehensive account reports
2. **Recap The Week** - Get a summary of weekly activities
3. **Research Account** - Deep dive into account information

**Features:**
- Hover animations
- Click interactions
- Icon support
- Disabled state

### AIChatInterface
The conversational AI interface that shows the thinking process.

**Features:**
- Real-time thinking steps display
- Progress tracking
- Account selector
- Multi-line input with keyboard shortcuts (Enter to send, Shift+Enter for new line)
- Step-by-step AI reasoning visualization

**Thinking Steps Example:**
```
Step 1 of 5: Getting the latest news about Rox Data Corp.
Step 2 of 5: Listing all notes related to Rox Data Corp.
Step 3 of 5: Listing all meeting transcripts related to Rox Data Corp.
Step 4 of 5: Listing all emails related to Rox Data Corp.
Step 5 of 5: Creating an interactive account report...
```

### AccountSelector
A dropdown selector for choosing the account context.

**Features:**
- Pre-populated sample accounts
- Icon support for accounts
- Smooth transitions

## Design Principles

### Visual Design
- **Clean & Elegant**: Minimalist design with focus on content
- **Dark Mode Support**: Fully compatible with dark mode
- **Animations**: Subtle fade-in and slide-in animations
- **Responsive**: Mobile-first approach

### User Experience
- **AI-Native**: Designed specifically for AI interactions
- **Progressive Disclosure**: Information revealed as needed
- **Feedback**: Clear visual feedback for all interactions
- **Accessibility**: Keyboard navigation support

## Theme Integration

The interface uses Certain AI's design tokens:
- Primary colors for branding
- Card components for content areas
- Border and shadow utilities
- Consistent spacing and typography

## Future Enhancements

### Assistant-UI Integration
The interface is prepared for [assistant-ui](https://www.assistant-ui.com/) integration:

```bash
pnpm install @assistant-ui/react @ai-sdk/google ai
```

Once installed, you can replace the mock chat interface with real AI capabilities:

1. Set up the AI runtime provider
2. Configure the model (Google Gemini, OpenAI, etc.)
3. Implement streaming responses
4. Add tool calling for actions

### Planned Features
- [ ] Real-time AI streaming responses
- [ ] Tool calling for database queries
- [ ] Multi-turn conversations with context
- [ ] Export and share reports
- [ ] Voice input support
- [ ] Collaborative sessions

## Usage

```tsx
import { AIHomeDashboard } from "~/app/_components/ai-home";

export default function HomePage() {
  return <AIHomeDashboard />;
}
```

## Customization

### Adding New Actions
To add new action cards, update the `AIHomeDashboard` component:

```tsx
<ActionCard
  title="Your New Action"
  icon={<YourIcon className="h-8 w-8 text-primary" />}
  onClick={() => handleActionClick("your-action")}
/>
```

### Customizing Thinking Steps
Update the thinking steps in `AIChatInterface`:

```tsx
const steps: ThinkingStep[] = [
  { id: "1", title: "Your step 1", status: "pending" },
  { id: "2", title: "Your step 2", status: "pending" },
  // Add more steps
];
```

## Technical Notes

- Built with Next.js 15 and React 19
- Uses Shadcn UI components
- Tailwind CSS for styling
- TypeScript for type safety
- Client-side state management with React hooks

## Support

For issues or questions about the AI home interface, refer to the main project documentation or contact the development team.

