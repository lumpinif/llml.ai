import { z } from 'zod';

// Update Window interface
/**
 * Global namespace containing interfaces for the Turndown library and the
 * GitHub Flavored Markdown plugin.
 *
 * @see https://github.com/mixmark/turndown
 * @see https://github.com/domchristie/turndown-plugin-gfm
 */
declare global {
  interface Window {
    TurndownService: {
      new (config: TurndownOptions): TurndownService;
    };
    turndownPluginGfm: {
      gfm: (service: TurndownService) => void;
    };
  }
}

export type TurndownPlugin = (service: TurndownService) => void;

export interface TurndownRule {
  filter: ElementFilter;
  replacement: ReplacementFunction;
}

export type ElementFilter = string | string[] | ((node: Node) => boolean);

export type ReplacementFunction = (
  content: string,
  node: Node,
  options: TurndownOptions,
) => string;

/**
 * Core interface for HTML to Markdown conversion service.
 * Provides methods for configuring and executing the conversion process.
 *
 * @property use - Applies plugins to extend conversion functionality
 * @property turndown - Converts HTML string to Markdown
 * @property addRule - Adds custom conversion rules
 * @property keep - Preserves specified elements during conversion
 */
export interface TurndownService {
  use: (plugin: TurndownPlugin | TurndownPlugin[]) => void;
  turndown: (html: string) => string;
  addRule: (key: string, rule: TurndownRule) => void;
  keep: (filter: ElementFilter) => void;
}

/**
 * Configuration options for Markdown output formatting.
 * Controls the style and syntax of generated Markdown elements.
 *
 * @property headingStyle - Header formatting style (# vs underlining)
 * @property horizontalRule - Character sequence for horizontal rules
 * @property bulletListMarker - Character for unordered list items
 * @property codeBlockStyle - Code block formatting style
 * @property fence - Code block fence character sequence
 * @property emDelimiter - Emphasis delimiter character
 * @property strongDelimiter - Strong emphasis delimiter sequence
 * @property linkStyle - Link reference style
 * @property linkReferenceStyle - Link reference format
 * @property preformattedCode - Whether to preserve code formatting
 */

export const TurndownOptionsSchema = z
  .object({
    headingStyle: z.enum(['setext', 'atx']).optional(),
    horizontalRule: z.string().optional(),
    bulletListMarker: z.enum(['-', '+', '*']).optional(),
    codeBlockStyle: z.enum(['indented', 'fenced']).optional(),
    fence: z.enum(['```', '~~~']).optional(),
    emDelimiter: z.enum(['_', '*']).optional(),
    strongDelimiter: z.enum(['__', '**']).optional(),
    linkStyle: z.enum(['inlined', 'referenced']).optional(),
    linkReferenceStyle: z.enum(['full', 'collapsed', 'shortcut']).optional(),
    preformattedCode: z.boolean().optional(),
  })
  .strict();

export type TurndownOptions = z.infer<typeof TurndownOptionsSchema>;
