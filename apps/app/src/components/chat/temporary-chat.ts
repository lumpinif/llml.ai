import type { Message } from 'ai';

export const temporaryMessages: Message[] = [
  {
    id: 'msg-2',
    content: 'I need help with React components',
    role: 'user',
  },
  {
    id: 'msg-3',
    content:
      "I'd be happy to help you with React components! What specific aspect would you like to learn about? For example:\n\n1. Component lifecycle\n2. Hooks and state management\n3. Props and data flow\n4. Component composition\n5. Performance optimization",
    role: 'assistant',
    reasoning:
      'Breaking down the topic into specific areas helps focus the discussion and provides a better learning experience.',
  },
  {
    id: 'msg-4',
    content: 'Can you explain hooks in detail?',
    role: 'user',
  },
  {
    id: 'msg-5',
    content:
      "React Hooks are functions that allow you to 'hook into' React state and lifecycle features from function components. Here are the most commonly used hooks:\n\n1. useState - Manages state in function components\n2. useEffect - Handles side effects like data fetching\n3. useContext - Subscribes to React context\n4. useRef - Persists values between renders\n5. useMemo - Memoizes expensive computations\n6. useCallback - Memoizes functions\n\nWould you like me to explain any of these in more detail?",
    role: 'assistant',
    reasoning:
      'Starting with an overview of hooks provides context before diving into specifics. The list format makes it easy to digest and choose a specific topic to explore further.',
  },
  {
    id: 'msg-6',
    content: 'Yes, please explain useState in more detail',
    role: 'user',
  },
  {
    id: 'msg-7',
    content:
      "The useState hook is the most basic React hook. Here's a detailed explanation:\n\n```jsx\nconst [count, setCount] = useState(0);\n```\n\nKey points about useState:\n\n1. It returns an array with two elements:\n   - The current state value\n   - A function to update the state\n\n2. The argument to useState is the initial state\n\n3. State updates trigger re-renders\n\n4. You can have multiple state variables in one component\n\nWould you like to see a practical example?",
    role: 'assistant',
  },
];
