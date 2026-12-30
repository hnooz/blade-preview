/**
 * Match balanced parentheses starting at the `(` at position `openAt`.
 * Returns [content_inside, index_after_close_paren] or null.
 */
export function matchBalancedParens(str: string, openAt: number): [string, number] | null {
	let depth = 1;
	let i = openAt + 1;
	while (i < str.length && depth > 0) {
		if (str[i] === '(') { depth++; }
		else if (str[i] === ')') { depth--; }
		i++;
	}
	if (depth !== 0) { return null; }
	return [str.slice(openAt + 1, i - 1), i];
}

/**
 * Find the matching closing directive for an opening one,
 * accounting for nesting of the same directive type.
 */
export function findClosingDirective(html: string, startPos: number, openKw: string, closeKw: string): number {
	let depth = 1;
	const re = new RegExp(`@(${openKw}|${closeKw})\\b`, 'g');
	re.lastIndex = startPos;
	let m: RegExpExecArray | null;
	while ((m = re.exec(html)) !== null) {
		if (m[1] === openKw) { depth++; }
		else { depth--; if (depth === 0) { return m.index; } }
	}
	return -1;
}
