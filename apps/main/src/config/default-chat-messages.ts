import type { UIMessage } from 'ai';

export const WHY_LLML_MESSAGES: UIMessage[] = [
  {
    id: 'intro-1',
    content: 'What is llml.ai and how can it help me build better products?',
    role: 'user',
    parts: [],
  },
  {
    id: 'intro-2',
    content: `# Welcome to llml.ai! \ud83d\ude80

llml.ai is your AI-powered companion for modern software development, bridging the gap between ideas and production-ready code.

## Key Features

### \ud83d\udc3d Smart Documentation Crawler
- Transform any documentation into LLM-friendly content instantly
- Just prefix any URL with **'llml.ai/*'** in your browser
- Get instant access to parsed, searchable documentation

### \ud83c\udfc8 Context-Aware Development
- Follow best practices and proven technologies
- Get recommendations based on your specific needs
- Stay updated with the latest tech standards

### \ud83d\udcda Your Personal Tech Library
- Save and organize crawled documentation
- Create and share custom AI projects
- Build your knowledge base for future reference`,
    role: 'assistant',
    parts: [],
  },
  {
    id: 'intro-3',
    content: 'Can you show me a real-world example of how llml.ai helps?',
    role: 'user',
    parts: [],
  },
  {
    id: 'intro-4',
    content: `# Authentication Implementation Example

Let's see how llml.ai transforms the way you build modern web apps:

## Traditional Approach \ud83d\ude13
- Hours spent reading scattered documentation
- Confusion between different auth solutions
- Risk of architectural mistakes
- Outdated or conflicting information

## With llml.ai \ud83c\udf1f
1. **Smart Documentation Analysis**
   - Crawl official docs from top auth providers
   - Get instant comparisons and insights
   - Access the latest best practices

2. **Guided Implementation**
   - Receive contextual recommendations
   - Follow industry-standard patterns
   - Get AI-powered code assistance

3. **Quality Assurance**
   - Custom rules for your AI coding editor
   - Consistency checks and validations
   - Best practices enforcement

---

### Ready to Start? 
1. \ud83d\udc1b Use our AI Crawler on your favorite docs
2. \ud83d\udc4d Ask specific technical questions
3. \ud83d\udcdd Build your reference library`,
    role: 'assistant',
    parts: [],
  },
  {
    id: 'intro-5',
    content: 'What makes llml.ai stand out from other AI coding assistants?',
    role: 'user',
    parts: [],
  },
  {
    id: 'intro-6',
    content: `# The llml.ai Difference

## \ud83d\udcda Documentation-First Approach
- Work with live, up-to-date documentation
- Access real-world, proven solutions
- Stay current with latest tech updates

## \ud83c\udfc8 Best Practices Focus
- Modern frameworks and libraries
- Current industry standards
- Production-ready patterns
- Scalable architectures

## \ud83d\udc48 Complete Development Lifecycle
1. **Ideation & Planning**
   - Feasible product brainstorming
   - Technology stack selection
   - Architecture planning

2. **Implementation**
   - Best practices guidance
   - Code quality standards
   - Custom editor rules

3. **Maintenance**
   - Documentation updates
   - Performance optimization
   - Security compliance

## \ud83d\ude80 Future-Ready Development
- Embrace code-in-English evolution
- Build on solid foundations
- Focus on architecture, not just code
- Stay ahead of tech trends`,
    role: 'assistant',
    parts: [],
  },
];
