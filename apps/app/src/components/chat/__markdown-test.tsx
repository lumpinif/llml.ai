import { MemoizedReactMarkdown } from './__markdown';

export const richMarkdownExample = `# Markdown Rich Text Example

## Text Formatting

Regular text with **bold**, *italic*, and ***bold italic*** formatting.
You can also use ~~strikethrough~~ for deleted text.

## Links and References

- [External Link](https://example.com)
- [Internal Link](#section)
- Reference-style [link][1]

[1]: https://reference-example.com

## Lists

### Ordered List
1. First item
2. Second item
   1. Nested item 1
   2. Nested item 2
3. Third item

### Unordered List
- Main point
  - Sub point
  - Another sub point
    - Even deeper point
- Another main point

## Code Examples

Inline \`code\` example.

\`\`\`typescript
// TypeScript example
interface User {
  id: string;
  name: string;
  email?: string;
}

function greetUser(user: User) {
  console.log(\`Hello, \${user.name}!\`);
}
\`\`\`

\`\`\`python
# Python example
def fibonacci(n: int) -> int:
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)
\`\`\`

## Tables (GFM)

| Feature | Support | Notes |
|---------|---------|-------|
| Tables | ✅ | Via remark-gfm |
| Lists | ✅ | Native support |
| Code | ✅ | With syntax highlighting |

## Math Equations (KaTeX)

Inline math: $E = mc^2$

Block math:
$$
\\frac{1}{n} \\sum_{i=1}^{n} x_i = \\bar{x}
$$

## Blockquotes

> This is a blockquote
> > With a nested blockquote
> > > And even deeper nesting

## Task Lists

- [x] Completed task
- [ ] Pending task
  - [x] Subtask 1
  - [ ] Subtask 2

## Footnotes

Here's a sentence with a footnote[^1].

[^1]: This is the footnote content.

## HTML Support (via rehype-raw)

<div align="center">
  <em>Centered text with HTML</em>
</div>

<details>
  <summary>Expandable section</summary>
  This content is hidden by default.
</details>

---

*End of rich markdown example*`;

export function MarkdownTest() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <MemoizedReactMarkdown>{richMarkdownExample}</MemoizedReactMarkdown>
    </div>
  );
}
