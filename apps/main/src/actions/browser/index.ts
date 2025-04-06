'use server';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import TurndownService from 'turndown';

export async function getMarkdown({
  html,
  url,
}: { html: string; url: string }) {
  const doc = new JSDOM(html, {
    url: url,
  });

  const reader = new Readability(doc.window.document);
  const parsedArticle = reader.parse();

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

  const readabilityMarkdown = turndownService.turndown(
    parsedArticle?.content || '',
  );

  return readabilityMarkdown;
}
