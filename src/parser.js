const cheerio = require('cheerio');

/**
 * Pure function: takes raw HTML string, returns the audit metrics.
 * No network/IO here — this is what makes it unit-testable in isolation.
 */
function parseHtml(html) {
  const $ = cheerio.load(html);

  const title = $('title').first().text().trim() || null;

  let metaDescription =
    $('meta[name="description"]').attr('content')?.trim() || null;

  // Fallback: try Open Graph description if standard meta description is missing
  if (!metaDescription) {
    metaDescription = $('meta[property="og:description"]').attr('content')?.trim() || null;
  }

  const h1Count = $('h1').length;

  let imagesMissingAlt = 0;
  $('img').each((_, el) => {
    const alt = $(el).attr('alt');
    if (alt === undefined || alt.trim() === '') {
      imagesMissingAlt++;
    }
  });
  const totalImages = $('img').length;

  // Strip script/style content before extracting text so JS/CSS doesn't pollute results
  $('script, style, noscript').remove();

  // Final fallback: if no meta/OG description exists, auto-generate one from
  // the first meaningful paragraph on the page, so the report always has
  // *something* useful to show instead of a blank field.
  let descriptionSource = 'meta';
  if (!metaDescription) {
    const firstParagraph = $('p')
      .toArray()
      .map((el) => $(el).text().trim())
      .find((text) => text.length > 40); // skip tiny/empty paragraphs

    if (firstParagraph) {
      metaDescription = firstParagraph.length > 160
        ? firstParagraph.slice(0, 157).trim() + '...'
        : firstParagraph;
      descriptionSource = 'auto-generated';
    }
  }

  const bodyText = $('body').text() || $.root().text();
  const words = bodyText
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  const wordCount = words.length;

  return {
    title,
    metaDescription,
    descriptionSource, // "meta" | "auto-generated" | null (if nothing found at all)
    h1Count,
    totalImages,
    imagesMissingAlt,
    wordCount,
  };
}

module.exports = { parseHtml };