export type Inline = string | {b: string;} | {em: string;} | {href: string;text: string;};
export type Block =
{p: Inline[];} |
{ul: Inline[][];} |
{ol: Inline[][];} |
{table: {head: string[];rows: string[][];};};
export interface Privacy {
  name: string;
  title: string;
  updated: string;
  intro: string;
  sections: [string, Block[]][];
}
export const PRIVACY_UPDATED: string;
export function displayName(raw: string): string;
export function buildPrivacy(content: unknown, host?: string): Privacy;
export function privacyHtml(content: unknown, host?: string): string;
