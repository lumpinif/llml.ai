'use server';
import { NodeHtmlMarkdown } from 'node-html-markdown';
import TurndownService from 'turndown';

export async function turnIntoMarkdown({ article }: { article: string }) {
  const turndownService = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
    emDelimiter: '_',
    strongDelimiter: '**',
    linkStyle: 'inlined',
    preformattedCode: true,
    fence: '```',
  });
  const turndownPluginGfm = require('turndown-plugin-gfm');
  turndownService.use(turndownPluginGfm.gfm);

  const markdown = turndownService.turndown(article || '');

  return markdown;
}

export async function nhmMarkdown({
  article,
}: { article: string }): Promise<string> {
  try {
    // Convert HTML to Markdown with custom translators
    // !! code block newlines issue
    const nhm = new NodeHtmlMarkdown({
      bulletMarker: '-',
      codeBlockStyle: 'fenced',
      emDelimiter: '_',
      strongDelimiter: '**',
      codeFence: '```',
      useInlineLinks: true,
    });

    return nhm.translate(article);
  } catch (error) {
    console.warn('Error converting HTML to Markdown:', error);
    return `Failed to convert HTML to Markdown: ${error}`;
  }
}
