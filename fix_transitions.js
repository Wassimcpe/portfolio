const fs = require('fs');
let css = fs.readFileSync('style.css', 'utf-8');

// 1. Reset all var(--dur-fast) and var(--dur-hover) to a unified standard.
css = css.replace(/--dur-\w+:.*?;/g, ''); // remove all --dur- variables 
css = css.replace(/--ease-\w+:.*?;/g, ''); // remove all --ease- variables
css = css.replace(/--ease:.*?;/g, ''); 

// 2. Insert standard motion variables
const newVariables = `
  /* Motion */
  --ease:       cubic-bezier(0.25, 1, 0.5, 1);
  --ease-in:    cubic-bezier(0.4, 0, 1, 1);
  --ease-out:   cubic-bezier(0.215, 0.61, 0.355, 1);
  
  --dur-fast:   300ms;
  --dur-med:    400ms;
  --dur-slow:   800ms;
  --dur-hover:  300ms;
  --dur-reveal: 800ms;
`;

css = css.replace(/\/\*\s*Motion\s*\*\*/, '/* Motion */'); // ensure comment is standard
css = css.replace(/\/\* Motion \*\/[\s\S]*?(?=} | \n\n|\n})/m, newVariables);

// Wait, the previous block is inside `:root { ... }`.
// Let's just fix it by replacing the block:
css = css.replace(/\/\* Motion \*\/[\s\S]*?\}/, newVariables + '\n}');

// 3. Clean up transitions globally to avoid duplicates
// A simpler approach: use regex to catch all transition: ...; lines and normalize them cleanly.
css = css.replace(/transition:\s*[^;]+;/g, (match) => {
  // If it's the scroll reveal (transform, opacity) let it be exactly what user asked
  if (match.includes('transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out);')) {
     return 'transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out);';
  }
  
  // Custom case for dot and ring
  if (match.includes('width var') || match.includes('height var')) {
     return 'transition: width var(--dur-hover) var(--ease-out), height var(--dur-hover) var(--ease-out), opacity var(--dur-hover) var(--ease-out);';
  }
  if (match.includes('cursor__dot')) {
    return 'transition: transform var(--dur-hover) var(--ease-out);'; 
  }

  // General catch all for normal hover states -> transition: all var(--dur-hover) var(--ease-out);
  // Exception: if it defines multiple explicit things, just simplify to all.
  if (match.includes('transform') || match.includes('opacity') || match.includes('color') || match.includes('background') || match.includes('border-color')) {
    return 'transition: all var(--dur-hover) var(--ease-out);';
  }
  
  return match;
});

// Also fix the scroll reveal transition
css = css.replace(/transition:.*?will-change/s, 
  'transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out);\n  will-change'
);

// Specifically ensure scale values match user request "Subtle scaling"
css = css.replace(/transform:\s*scale\(1\.[0-9]+\)/g, (match) => {
   if (match.includes('1.5')) return match; // keep pulse
   return 'transform: scale(1.02)';
});

// Also make translation on hover subtle
css = css.replace(/transform: translate(?:Y|X|-|\(|\)|[a-z0-9]| )+;/g, (match) => {
   if (match.includes('-50%')) return match; // Keep cursor transforms
   if (match.includes('20px') || match.includes('28px')) return match; // Keep scroll reveal
   if (match.includes('translate(')) return 'transform: translate(2px, -2px);'; // Arrow hover
   if (match.includes('translateY')) return 'transform: translateY(-2px);'; // Button hover
   return match;
});

fs.writeFileSync('style.css.fixed', css);
