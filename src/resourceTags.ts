/**
 * Extracts and strips <link>/<script> resource tags from raw blade source.
 *
 * Tags are matched first and attributes second: a single regex spanning both
 * backtracks cubically on unclosed tags and can freeze the extension host.
 */

function extractUrls(content: string, tagRe: RegExp, attrRe: RegExp): string[] {
	const urls = new Set<string>();
	for (const [tag] of content.matchAll(tagRe)) {
		const url = attrRe.exec(tag)?.[1];
		if (url) { urls.add(url); }
	}
	return [...urls];
}

/**
 * Extract CDN stylesheet URLs from raw blade content.
 */
export function extractCdnStyles(content: string): string[] {
	return extractUrls(content, /<link[^<>]*>/gi, /\shref=["'](https:\/\/[^"']+)["']/i);
}

/**
 * Extract CDN script URLs from raw blade content.
 */
export function extractCdnScripts(content: string): string[] {
	return extractUrls(content, /<script[^<>]*>/gi, /\ssrc=["'](https:\/\/[^"']+)["']/i);
}

/**
 * Remove <link rel="stylesheet"> and <script src="..."> tags
 * so they aren't duplicated when we re-inject them in <head>.
 */
export function stripResourceTags(html: string): string {
	return html
		.replace(/<link[^<>]*>/gi, tag => /\srel=["']stylesheet["']/i.test(tag) ? '' : tag)
		.replace(/<script[^<>]*>\s*<\/script>/gi, tag => /\ssrc=["'][^"']+["']/i.test(tag) ? '' : tag);
}

/**
 * Return a normalized https URL safe for a double-quoted attribute, or ''.
 * Plain http is rejected: scripts get the CSP nonce, so a MITM could run code.
 */
export function sanitizeUrl(url: string): string {
	try {
		const parsed = new URL(url);
		return parsed.protocol === 'https:' ? parsed.href : '';
	} catch {
		return '';
	}
}
