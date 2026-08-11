import GithubSlugger from "github-slugger";

// Pulls ## and ### headings out of raw markdown and slugs them the same
// way rehype-slug does, so the in-page TOC links line up with the
// anchors react-markdown actually renders.
export function extractHeadings(markdown) {
  const slugger = new GithubSlugger();
  const lines = markdown.split("\n");
  const headings = [];
  let inCodeFence = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = /^(#{2,3})\s+(.*)$/.exec(line.trim());
    if (!match) continue;

    const depth = match[1].length; // 2 or 3
    const text = match[2].replace(/[*`]/g, "").trim();
    const slug = slugger.slug(text);
    headings.push({ depth, text, slug });
  }

  return headings;
}
