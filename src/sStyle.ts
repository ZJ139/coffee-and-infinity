import type {Element, ElementContent, Root, RootContent} from 'hast';

const textOf = (node: RootContent): string => 'value' in node ? node.value : 'children' in node ? node.children.map(textOf).join('') : '';
const element = (tagName: string, className: string, children: ElementContent[]): Element =>
  ({type: 'element', tagName, properties: {className: className.split(' ')}, children});

// These older real-analysis boxes use the result's name as their entire title.
const namedStatements = new Set(['简单函数的平均逼近', 'Riemann–Lebesgue 引理', '下方图形与分布函数公式']);
const paragraphClasses = {theorem: 's-statement', example: 's-example', caution: 's-example', proof: 's-proof'};

function labelKind(label: string): keyof typeof paragraphClasses | undefined {
  // Match a complete label, so e.g. 定义域 and 解题顺序 remain ordinary emphasis.
  const [prefix] = label.split(/[\s\d:：。.(（、]/u, 1);
  if (/^(定义|定理|命题|推论|引理|性质|公式|核心公式)$/u.test(prefix)) return 'theorem';
  if (/^(例|例题|反例)$/u.test(prefix)) return 'example';
  if (/^(辨析|题意|题意辨析|注意|警示|检查清单|理论预告)$/u.test(prefix)) return 'caution';
  if (/^(解|解答|证|证明|证法[一二三四五六七八九十]*)$/u.test(prefix)) return 'proof';
}

// Scope the lighter variable-font weight to Latin names. The CJK label,
// numbering, TeX/MathML, code, IDs and the surrounding paragraph stay intact.
const resultName = /定理|引理|推论|命题|不等式|公式|准则|判别法|恒等式|法则/;
function markLatinNames(title: Element) {
  title.children = title.children.flatMap<ElementContent>(child => {
    if (child.type !== 'text') {
      if (child.type === 'element' && ['em','strong','a'].includes(child.tagName)) markLatinNames(child);
      return [child];
    }
    const words = child.value.split(/(\p{Script=Latin}+(?:[-’'–‑]\p{Script=Latin}+)*)/u);
    if (words.length === 1) return [child];
    return words.flatMap<ElementContent>((value,index) => {
      if (!value) return [];
      const text = {type:'text' as const,value};
      return [index % 2 ? element('span','theorem-latin',[text]) : text];
    });
  });
}

// Keep title and statement separate even when Markdown puts both in one paragraph.
// The transform is opt-in and never rebuilds formula nodes or their accessibility data.
export default function rehypeSStyle() {
  return (tree: Root) => {
    for (const node of tree.children) {
      if (node.type !== 'element') continue;
      if (/^h[1-6]$/.test(node.tagName) && resultName.test(textOf(node))) markLatinNames(node);
      if (node.tagName === 'p') {
        if (textOf(node).startsWith('主线：')) node.properties.className = ['s-lead'];
        // Unquoted statements can continue across display equations and paragraphs.
        // Mark just the leading label to keep those continuations together.
        const title = node.children[0];
        if (title?.type === 'element' && title.tagName === 'strong') {
          const label = textOf(title).trim();
          const kind = labelKind(label);
          if (kind === 'theorem' || resultName.test(label)) markLatinNames(title);
          if (kind) title.properties.className = [paragraphClasses[kind]];
        }
        continue;
      }
      if (node.tagName !== 'blockquote') continue;
      const first = node.children.find(child => child.type !== 'text' || child.value.trim());
      if (first?.type !== 'element' || first.tagName !== 'p') continue;
      const title = first.children[0];
      if (title?.type !== 'element' || title.tagName !== 'strong') continue;
      const label = textOf(title).trim();
      const kind = namedStatements.has(label) ? 'theorem' : labelKind(label);
      if (kind === 'theorem' || resultName.test(label)) markLatinNames(title);
      if (!kind || kind === 'proof') continue;
      const remainder = first.children.slice(1);
      if (remainder[0]?.type === 'text') remainder[0].value = remainder[0].value.replace(/^\s+/u, '');
      const hasStatement = remainder.some(child => child.type !== 'text' || child.value.trim());
      const body = node.children.flatMap(child => child === first
        ? hasStatement ? [{...first, children: remainder}] : [] : [child]);
      node.tagName = 'div';
      node.properties.className = ['s-box', `s-box-${kind}`];
      node.children = [element('div', 's-box-title', [title]), element('div', 's-box-body', body)];
    }
  };
}
