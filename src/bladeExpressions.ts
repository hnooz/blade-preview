export function resolveOutputExpressions(html: string): string {
	// `\s*` next to a lazy group backtracks cubically on unclosed tags; trim() instead.
	// Raw output {!! !!}
	html = html.replace(/\{!!([\s\S]+?)!!\}/g, (_match, expr: string) => {
		return renderExpression(expr.trim());
	});
	// Escaped output {{ }}
	html = html.replace(/\{\{([\s\S]*?)\}\}/g, (_match, expr: string) => {
		return renderExpression(expr.trim());
	});
	return html;
}

function renderExpression(expr: string): string {
	// Laravel helpers → empty in preview
	if (/^old\s*\(/.test(expr)) { return ''; }
	if (/^session\s*\(/.test(expr)) { return ''; }

	// config('key', 'default') → default value
	const cfgDefault = expr.match(/^config\s*\(\s*['"](.+?)['"]\s*,\s*['"](.+?)['"]\s*\)$/);
	if (cfgDefault) { return escapeHtml(cfgDefault[2]); }

	// config('key') → last segment
	const cfgKey = expr.match(/^config\s*\(\s*['"](.+?)['"]\s*\)$/);
	if (cfgKey) {
		const parts = cfgKey[1].split('.');
		return escapeHtml(parts[parts.length - 1]);
	}

	// $var ?? 'default' or $var ?? "default"
	const coalesceStr = expr.match(/^.+?\?\?\s*(['"])(.*?)\1\s*$/);
	if (coalesceStr) { return escapeHtml(coalesceStr[2]); }

	// $var ?? number
	const coalesceNum = expr.match(/^.+?\?\?\s*(\d+)\s*$/);
	if (coalesceNum) { return coalesceNum[1]; }

	// $var->prop
	const arrow = expr.match(/^\$\w+->(\w+)$/);
	if (arrow) { return escapeHtml(arrow[1]); }

	// $var['key']
	const bracket = expr.match(/^\$\w+\[\s*'(\w+)'\s*\]$/);
	if (bracket) { return escapeHtml(bracket[1]); }

	// $var
	const simple = expr.match(/^\$(\w+)$/);
	if (simple) { return escapeHtml(simple[1]); }

	return escapeHtml(expr);
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}
