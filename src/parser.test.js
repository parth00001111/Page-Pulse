const { parseHtml } = require('./parser');

describe('parseHtml', () => {
  test('extracts all fields correctly from a well-formed page (happy path)', () => {
    const html = `
      <html>
        <head>
          <title>My Test Page</title>
          <meta name="description" content="A page for testing." />
        </head>
        <body>
          <h1>Welcome</h1>
          <h1>Second heading</h1>
          <img src="a.jpg" alt="A description" />
          <img src="b.jpg" />
          <img src="c.jpg" alt="" />
          <p>This is some sample body text with several words in it.</p>
        </body>
      </html>
    `;

    const result = parseHtml(html);

    expect(result.title).toBe('My Test Page');
    expect(result.metaDescription).toBe('A page for testing.');
    expect(result.h1Count).toBe(2);
    expect(result.totalImages).toBe(3);
    expect(result.imagesMissingAlt).toBe(2); // missing attr + empty string
    expect(result.wordCount).toBeGreaterThan(0);
  });

  test('handles a page missing title, meta, and images (failure case 1: sparse HTML)', () => {
    const html = `<html><body><p>Just text, nothing else.</p></body></html>`;

    const result = parseHtml(html);

    expect(result.title).toBeNull();
    expect(result.metaDescription).toBeNull();
    expect(result.h1Count).toBe(0);
    expect(result.totalImages).toBe(0);
    expect(result.imagesMissingAlt).toBe(0);
    expect(result.wordCount).toBeGreaterThan(0);
  });

  test('does not crash on empty or garbage input (failure case 2: malformed/empty HTML)', () => {
    expect(() => parseHtml('')).not.toThrow();
    expect(() => parseHtml('<<<not really html>>>')).not.toThrow();

    const result = parseHtml('');
    expect(result.title).toBeNull();
    expect(result.wordCount).toBe(0);
  });

  test('excludes script and style content from word count', () => {
    const html = `
      <html>
        <head><style>.a { color: red; }</style></head>
        <body>
          <script>var x = 1; function foo() { return x; }</script>
          <p>Only three words here.</p>
        </body>
      </html>
    `;
    const result = parseHtml(html);
    expect(result.wordCount).toBe(4);
  });
});