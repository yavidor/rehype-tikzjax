import { visit } from 'unist-util-visit';
import { fromHtml } from 'hast-util-from-html';
import tex2svg from 'node-tikzjax';
const renderTikz = tex2svg.default || tex2svg;
let processing = Promise.resolve();
function isTikzBlock(node) {
    return (node.tagName === 'pre' &&
        node.children?.length === 1 &&
        node.children[0].type === 'element' &&
        node.children[0]?.tagName === 'code' &&
        node.children[0].properties?.className?.includes('language-tikz') &&
        node.children[0].children[0].type === 'text') === true;
}
const RehypeTikzjax = (options = {}) => {
    const { className = 'tikz-diagram', removeBlankLines = true, onError = 'skip', adaptiveColors = false, ...tikzOptions } = options;
    return async (tree) => {
        const nodesToConvert = [];
        visit(tree, 'element', (node, index, parent) => {
            if (isTikzBlock(node) && index !== undefined && parent) {
                nodesToConvert.push({ node, index, parent });
            }
        });
        for (const target of nodesToConvert) {
            const { node, index, parent } = target;
            let tikzsrc = node.children[0].children[0].value;
            if (removeBlankLines)
                tikzsrc = tikzsrc.replace(/\n\s*\n/g, '\n');
            await new Promise((resolve, reject) => {
                processing = processing.then(async () => {
                    try {
                        let svg = await renderTikz(tikzsrc, tikzOptions);
                        if (adaptiveColors) {
                            svg = svg
                                .replaceAll(/("#000"|"black")/g, `"currentColor"`)
                                .replaceAll(/("#fff"|"white")/g, `"var(--background-primary)"`);
                        }
                        const svgHast = fromHtml(svg, { fragment: true });
                        const svgNode = svgHast.children[0];
                        if (className) {
                            svgNode.properties = svgNode.properties || {};
                            svgNode.properties.className = [
                                ...(Array.isArray(svgNode.properties.className) ? svgNode.properties.className : []),
                                className
                            ];
                        }
                        parent.children[index] = svgNode;
                        resolve();
                    }
                    catch (err) {
                        if (onError == 'throw') {
                            reject(err);
                        }
                        else {
                            console.error(err);
                            resolve();
                        }
                    }
                });
            });
        }
    };
};
export default RehypeTikzjax;
