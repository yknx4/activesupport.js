export function detectIndentation(input: string): string {
  return input.match(/^[ \t]/m)?.[0] ?? ' '
}
