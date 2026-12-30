export function processInlineDirectives(html: string): string {
	// Form tokens
	html = html.replace(/@csrf/g, '<input type="hidden" name="_token" value="preview">');
	html = html.replace(/@method\(\s*['"](.+?)['"]\s*\)/g, '<input type="hidden" name="_method" value="$1">');

	// Template inheritance
	html = html.replace(/@extends\(\s*['"](.+?)['"]\s*\)/g, '');
	html = html.replace(/@section\(\s*['"]([^'"\n]+)['"]\s*(?:,\s*['"](.+?)['"]\s*)?\)/g, '');
	html = html.replace(/@endsection/g, '');
	html = html.replace(/@yield\(\s*['"]([^'"\n]+)['"]\s*(?:,\s*['"](.+?)['"]\s*)?\)/g,
		(_m: string, _name: string, def: string | undefined) => def || '');

	// Includes, stacks, components
	html = html.replace(/@include\(\s*['"](.+?)['"]\s*(?:,\s*(\[[\s\S]*?\]))?\s*\)/g, '');
	html = html.replace(/@push\(\s*['"](.+?)['"]\s*\)/g, '');
	html = html.replace(/@endpush/g, '');
	html = html.replace(/@stack\(\s*['"](.+?)['"]\s*\)/g, '');
	html = html.replace(/@component\(\s*['"](.+?)['"]\s*\)/g, '');
	html = html.replace(/@endcomponent/g, '');
	html = html.replace(/@slot\(\s*['"](.+?)['"]\s*\)/g, '');
	html = html.replace(/@endslot/g, '');

	return html;
}
