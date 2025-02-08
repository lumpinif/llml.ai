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
  {
    id: 'test-rich-markdown',
    role: 'assistant',
    content: `# Markdown Example
 
This is a sample paragraph that demonstrates how markdown content can be rendered in your application. It shows various markdown elements working together.
 
## Features List
 
- Clean and simple syntax
- Support for headings and paragraphs
- Bullet point lists
- Easy to read and write
- Customizable styling
 
## Text Formatting
 
You can make text **bold**, *italic*, or ***both***. You can also use ~~strikethrough~~ text.

### Superscript and Subscript

* Superscript: X^2^
* Subscript: H~2~O

### Emoji & Special Characters

* 🚀 Rocket
* 🌟 Star
* 💡 Light Bulb
* © Copyright
* ® Registered
* ™ Trademark
 
### Links and Images
 
Here's a [link to GitHub](https://github.com) and below is a sample image:
 
![Markdown Logo](https://markdown-here.com/img/icon256.png)

#### Link References

[GitHub][1]
[Stack Overflow][2]
[Medium][3]

[1]: https://github.com
[2]: https://stackoverflow.com
[3]: https://medium.com
 
### Code Examples
 
Inline code: \`const greeting = "Hello World!"\`
 
#### Code Block with Syntax Highlighting
 
\`\`\`javascript
// Code block
function sayHello() {
  console.log("Hello!");
}
\`\`\`

\`\`\`python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)
\`\`\`

\`\`\`css
.markdown-body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    font-size: 16px;
    line-height: 1.5;
    word-wrap: break-word;
}
\`\`\`
 
### Blockquotes
 
> This is a blockquote
> It can span multiple lines
>> And can be nested
>>> Even deeper nesting
>
> * Lists inside blockquotes
> * Another item
>
> \`code\` in blockquotes
 
### Tables
 
#### Simple Table
| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Row 1    | Data     | Data     |
| Row 2    | Data     | Data     |

#### Table Alignment
| Left | Center | Right |
|:-----|:------:|------:|
|Left  |Center  |Right  |
|align |align   |align  |

#### Complex Table
| Feature | Support | Notes |
|---------|---------|-------|
| Tables  | ✅ | With header |
| Alignment | ✅ | Left, right, center |
| Formatting | ✅ | **Bold**, *italic*, \`code\` |
 
### Task Lists
 
- [x] Completed task
- [ ] Pending task
- [ ] Another task
  - [x] Nested completed task
  - [ ] Nested pending task
 
### Horizontal Rules
 
Default
---

Asterisks
***

Underscores
___
 
### Ordered List
 
1. First item
2. Second item
3. Third item
   1. Sub-item 1
   2. Sub-item 2
      * Mixed list type
      * Another bullet
   3. Sub-item 3
4. Fourth item

### Definition Lists

Term 1
: Definition 1
: Another definition

Term 2
: Definition 2

### Footnotes

Here's a sentence with a footnote[^1].

Here's another sentence with a footnote[^2].

[^1]: This is the first footnote.
[^2]: This is the second footnote with multiple lines.
    Indent the lines to include them in the footnote.

### Abbreviations

*[HTML]: Hyper Text Markup Language
*[W3C]: World Wide Web Consortium

HTML is a markup language standardized by the W3C.

### Custom Containers

::: warning
*here be dragons*
:::

::: tip
**useful information**
:::

### Math Expressions

Inline math: $E = mc^2$

Block math:

$$
\\begin{aligned}
  \\nabla \\times \\vec{\\mathbf{B}} -\\, \\frac1c\\, \\frac{\\partial\\vec{\\mathbf{E}}}{\\partial t} & = \\frac{4\\pi}{c}\\vec{\\mathbf{j}} \\\\
  \\nabla \\cdot \\vec{\\mathbf{E}} & = 4 \\pi \\rho \\\\
  \\nabla \\times \\vec{\\mathbf{E}}\\, +\\, \\frac1c\\, \\frac{\\partial\\vec{\\mathbf{B}}}{\\partial t} & = \\vec{\\mathbf{0}} \\\\
  \\nabla \\cdot \\vec{\\mathbf{B}} & = 0
\\end{aligned}
$$

### ASCII Art Diagrams

\`\`\`
+------------+         +-----------+
|   Start    |         |    End    |
+------------+         +-----------+
       |                    ^
       v                    |
+------------+         +-----------+
|  Process   |-------->| Decision  |
+------------+         +-----------+
\`\`\`

Or a simpler flow:

\`\`\`
Start --> Process --> Decision
  ^                     |
  |                     v
  +-------- Loop <------+
\`\`\``,
  },
];
