import { findClosingDirective, matchBalancedParens } from './bladeScan';

const MAX_NESTING_ITERATIONS = 20;

export function processBlockDirectives(html: string): string {
	let prev = '';
	let iterations = 0;
	while (prev !== html && iterations < MAX_NESTING_ITERATIONS) {
		prev = html;
		html = processIfBlocks(html);
		html = processLoopBlocks(html, 'foreach', 'endforeach');
		html = processLoopBlocks(html, 'for', 'endfor');
		html = processLoopBlocks(html, 'while', 'endwhile');
		html = processSimpleBlock(html, 'auth', 'endauth');
		html = processSimpleBlock(html, 'guest', 'endguest');
		html = processSimpleBlock(html, 'isset', 'endisset');
		html = processSimpleBlock(html, 'empty', 'endempty');
		iterations++;
	}
	return html;
}

function processIfBlocks(html: string): string {
	const result: string[] = [];
	let lastIndex = 0;
	const re = /@if\s*\(/g;
	let m: RegExpExecArray | null;

	while ((m = re.exec(html)) !== null) {
		const parenOpen = m.index + m[0].length - 1;
		const balanced = matchBalancedParens(html, parenOpen);
		if (!balanced) { continue; }
		const [, afterParen] = balanced;

		const endifStart = findClosingDirective(html, afterParen, 'if', 'endif');
		if (endifStart === -1) { continue; }

		const body = html.slice(afterParen, endifStart);
		const endifEnd = endifStart + '@endif'.length;

		result.push(html.slice(lastIndex, m.index));
		result.push(extractIfBranches(body));
		lastIndex = endifEnd;
		re.lastIndex = endifEnd;
	}
	result.push(html.slice(lastIndex));
	return result.join('');
}

function extractIfBranches(body: string): string {
	const splitPoints: { index: number; length: number }[] = [];

	const elseifRe = /@elseif\s*\(.+?\)/g;
	const elseRe = /@else(?!if)/g;
	let m: RegExpExecArray | null;

	while ((m = elseifRe.exec(body)) !== null) {
		splitPoints.push({ index: m.index, length: m[0].length });
	}
	while ((m = elseRe.exec(body)) !== null) {
		splitPoints.push({ index: m.index, length: m[0].length });
	}
	splitPoints.sort((a, b) => a.index - b.index);

	if (splitPoints.length === 0) { return body; }

	const parts: string[] = [body.substring(0, splitPoints[0].index)];
	for (let i = 0; i < splitPoints.length; i++) {
		const start = splitPoints[i].index + splitPoints[i].length;
		const end = i + 1 < splitPoints.length ? splitPoints[i + 1].index : body.length;
		parts.push(body.substring(start, end));
	}
	return parts.join('\n');
}

function processLoopBlocks(html: string, open: string, close: string): string {
	const result: string[] = [];
	let lastIndex = 0;
	const re = new RegExp(`@${open}\\s*\\(`, 'g');
	let m: RegExpExecArray | null;

	while ((m = re.exec(html)) !== null) {
		const parenOpen = m.index + m[0].length - 1;
		const balanced = matchBalancedParens(html, parenOpen);
		if (!balanced) { continue; }
		const [, afterParen] = balanced;

		const endStart = findClosingDirective(html, afterParen, open, close);
		if (endStart === -1) { continue; }

		const body = html.slice(afterParen, endStart);
		const endEnd = endStart + `@${close}`.length;

		result.push(html.slice(lastIndex, m.index));
		result.push(body);
		lastIndex = endEnd;
		re.lastIndex = endEnd;
	}
	result.push(html.slice(lastIndex));
	return result.join('');
}

function processSimpleBlock(html: string, open: string, close: string): string {
	const openRe = new RegExp(`@${open}(?:\\s*\\([^)]*\\))?`, 'g');
	const closeRe = new RegExp(`@${close}`, 'g');
	const result: string[] = [];
	let lastIndex = 0;
	let m: RegExpExecArray | null;

	while ((m = openRe.exec(html)) !== null) {
		const afterOpen = m.index + m[0].length;
		closeRe.lastIndex = afterOpen;
		const cm = closeRe.exec(html);
		if (!cm) { continue; }

		result.push(html.slice(lastIndex, m.index));
		result.push(html.slice(afterOpen, cm.index));
		lastIndex = cm.index + cm[0].length;
		openRe.lastIndex = lastIndex;
	}
	result.push(html.slice(lastIndex));
	return result.join('');
}
