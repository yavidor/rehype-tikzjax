import type { Plugin } from 'unified';
import type { Root } from 'hast';
import type { TeXOptions, SvgOptions } from 'node-tikzjax';
export interface RehypeTikzjaxOptions extends TeXOptions, SvgOptions {
    className?: string;
    removeBlankLines?: boolean;
    onError?: 'skip' | 'throw';
    adaptiveColors?: boolean;
}
declare const RehypeTikzjax: Plugin<[RehypeTikzjaxOptions?], Root>;
export default RehypeTikzjax;
