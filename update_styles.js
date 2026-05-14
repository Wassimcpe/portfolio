const fs = require('fs');
let css = fs.readFileSync('style.css', 'utf-8');

css = css.replace(
  /(--dur-fast:\s*)200ms;/g,
  '$1300ms;\n  --dur-hover:   300ms;\n  --dur-reveal:  800ms;\n  --ease-out:    cubic-bezier(0.215, 0.61, 0.355, 1);'
);

// We want fade-in slightly upward on scroll, duration 0.6-1s, easing ease-out
css = css.replace(
  /transform: translateY\(28px\);\n\s*transition: opacity 0.75s var\(--ease\), transform 0.75s var\(--ease\);/g,
  'transform: translateY(20px);\n  transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out);'
);

// Update global transitions
css = css.replace(/transition:.*?0\.3s ease/g, 'transition: all var(--dur-hover) var(--ease-out)');
css = css.replace(/transition: (.*?)(?:var\(--dur-[a-z]+\)|[0-9]+ms|[0-9.]+s) (?:var\(--ease\)|ease|ease-out|ease-in-out)/g, (match, props) => {
  if (match.includes('--dur-reveal')) return match; // skip our new one
  if (props.trim() === 'all') return 'transition: all var(--dur-hover) var(--ease-out)';
  return 'transition: ' + props + 'var(--dur-hover) var(--ease-out)';
});

// Reduce scaling/translations for more subtlety
css = css.replace(/transform: scale\(1\.04\);/g, 'transform: scale(1.02);');
css = css.replace(/transform: scale\(1\.06\);/g, 'transform: scale(1.03);');
css = css.replace(/transform: scale\(1\.08\);/g, 'transform: scale(1.04);');
css = css.replace(/transform: translateY\(-4px\);/g, 'transform: translateY(-2px);');

fs.writeFileSync('style.css', css);
console.log("Updated styles.css for animations");
