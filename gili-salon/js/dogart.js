/* ============================================================
   איור קו של כלב בטיפוח — באותה שפה של הלוגו (קו אחד, רציף).
   mode: 'groom'  — מספריים עוברים על הגב, תלתלים נושרים, ניצוצות.
         'happy'  — הכלב קופץ משמחה, זנב מכשכש, לבבות עולים.
   ============================================================ */
(function () {
  const tufts = [[96, 118], [108, 100], [122, 88], [138, 76], [148, 60], [90, 140]]
    .map(([x, y], i) => `<path class="g-tuft" style="--i:${i}" d="M${x} ${y} c-5 -3 -6 -10 -1 -13 c3 4 6 6 9 5 c-1 4 -4 7 -8 8z"/>`).join('');

  function groomSVG(mode = 'groom') {
    return `
<svg class="groom ${mode}" viewBox="0 0 260 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path class="g-ground" d="M12 170 H120 M150 170 H248"/>
  <g class="g-body">
    <path class="g-tail" d="M84 142 C62 140 54 120 60 100"/>
    <path d="M94 168 C70 162 66 130 86 118 C98 102 114 88 134 76 C144 68 148 56 152 46 C158 32 176 28 187 38 C193 44 199 48 207 52 C213 56 211 65 202 65 L187 67 C179 71 173 77 171 88 C167 106 167 132 169 160 C169 168 161 170 156 168"/>
    <path d="M94 168 H140 M102 134 C122 128 134 146 128 168 M151 110 C150 132 150 150 152 168"/>
    <path class="g-ear" d="M157 44 C146 52 144 71 152 84 C161 78 165 62 163 46"/>
    <path class="g-collar" d="M160 78 C166 86 173 88 180 83"/>
    <circle cx="183" cy="47" r="2.8" fill="currentColor" stroke="none"/>
    <circle cx="205" cy="57" r="3.4" fill="currentColor" stroke="none"/>
    <path class="g-tongue" d="M193 67 c1 8 7 9 8 2"/>
    <g class="g-tufts">${tufts}</g>
  </g>
  <g class="g-sc">
    <g class="g-blade-a"><circle cx="-11" cy="-16" r="6"/><path d="M-7 -12 L14 10"/></g>
    <g class="g-blade-b"><circle cx="11" cy="-16" r="6"/><path d="M7 -12 L-14 10"/></g>
  </g>
  <g class="g-spark"><path d="M118 52 v10 M113 57 h10"/><path d="M84 84 v8 M80 88 h8"/><path d="M226 30 v8 M222 34 h8"/></g>
  <g class="g-hearts"><path d="M214 40 c-4 -6 -12 -2 -8 4 l8 7 l8 -7 c4 -6 -4 -10 -8 -4z"/><path d="M232 66 c-3 -4 -9 -1 -6 3 l6 5 l6 -5 c3 -4 -3 -7 -6 -3z"/></g>
</svg>`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-groom]').forEach((el) => { el.innerHTML = groomSVG(el.dataset.groom || 'groom'); });
  });
  window.Gili = Object.assign(window.Gili || {}, { groomSVG });
})();
