/**
 * Transforms raw Blade template source into preview-safe HTML.
 *
 * Uses a multi-pass pipeline:
 *  1. Strip comments & PHP blocks
 *  2. Process block directives (@if, @foreach, etc.)
 *  3. Process inline directives (@csrf, @extends, etc.)
 *  4. Resolve output expressions ({{ }}, {!! !!})
 *  5. Clean up asset directives (@vite)
 */

import { processBlockDirectives } from './bladeBlocks';
import { resolveOutputExpressions } from './bladeExpressions';
import { processInlineDirectives } from './bladeInline';

export class BladeRenderer {

	render(source: string): string {
		let html = source;
		try {
			html = this._removeComments(html);
			html = this._removePhpBlocks(html);
			html = processBlockDirectives(html);
			html = processInlineDirectives(html);
			html = resolveOutputExpressions(html);
			html = this._removeAssetDirectives(html);
		} catch {
			// Return partially-processed HTML rather than crashing the preview
		}
		return html;
	}

	// ── Pass 1: Strip comments & PHP ────────────────────────────────

	private _removeComments(html: string): string {
		return html.replace(/\{\{--[\s\S]*?--\}\}/g, '');
	}

	private _removePhpBlocks(html: string): string {
		return html.replace(/@php[\s\S]*?@endphp/g, '');
	}

	// ── Pass 5: Asset directives ────────────────────────────────────

	private _removeAssetDirectives(html: string): string {
		html = html.replace(/@vite\s*\(\s*['"](.+?)['"]\s*\)/g, '');
		html = html.replace(/@vite\s*\(\s*\[[\s\S]*?\]\s*\)/g, '');
		return html;
	}
}
