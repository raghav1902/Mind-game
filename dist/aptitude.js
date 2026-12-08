/* Aptitude Curriculum Hub: 25 Chapters × 3 Progressive Levels (75 Levels / 225 ★) + 25 SVG Diagrams + Dynamic Generators */
import { quantChapters } from './aptitude-quant.js';
import { otherChapters } from './aptitude-other.js';

export const aptitudePillars = [
  { id: 'quant',  name: 'Quantitative Math',  short: 'Quant',  skillId: 'math',   color: '#244e3d', desc: 'Numbers, arithmetic, interest, mixtures, algebra, geometry & mensuration.' },
  { id: 'logic',  name: 'Logical Reasoning',  short: 'Logic',  skillId: 'logic',  color: '#0d9488', desc: 'Series, clocks, calendars, coding, directions, seating, syllogisms & data sufficiency.' },
  { id: 'verbal', name: 'Verbal Ability',     short: 'Verbal', skillId: 'words',  color: '#b45309', desc: 'Synonyms, analogies, grammar, para-jumbles & reading comprehension.' },
  { id: 'visual', name: 'Visual & Data',      short: 'Visual', skillId: 'visual', color: '#be185d', desc: 'Mirrors, rotations, painted cubes, tables, pie charts & sum grids.' }
];

export const levelTiers = [
  { tier: 1, name: 'Foundation',     short: 'L1 · Basics',  desc: 'Untimed · Core rules & direct questions',     timed: false, parSec: 0,   reward: 10 },
  { tier: 2, name: 'Exam Standard',  short: 'L2 · Exam',    desc: 'Untimed · Apply the method to exam-style problems',      timed: false, parSec: 0,   reward: 15 },
  { tier: 3, name: 'Speed & Tricky', short: 'L3 · Speed',   desc: 'Multi-step problems · 4-minute target', timed: true,  parSec: 240, reward: 25 }
];

export const aptitudeChapters = [...quantChapters, ...otherChapters].map(ch => ({
  ...ch,
  drills: ch.levels[1]
}));

const svgWrap = (inner, label) =>
  '<svg class="lessonSvg" viewBox="0 0 320 112" role="img" aria-label="' + label + '">' + inner + '</svg>';

export function chapterDiagram(id) {
  switch (id) {
    case 'number-system':
      return svgWrap(
        '<rect x="14" y="14" width="292" height="84" rx="8" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<text x="28" y="36" font-size="11" font-weight="700" fill="var(--muted)">UNIT DIGIT CYCLE (Base 7)</text>' +
        ['7¹=7', '7²=49', '7³=343', '7⁴=2401'].map((t, i) =>
          '<rect x="' + (28 + i * 68) + '" y="46" width="58" height="36" rx="6" fill="var(--surface)" stroke="var(--accentBorder)"/>' +
          '<text x="' + (57 + i * 68) + '" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">' + t + '</text>'
        ).join('') +
        '<path d="M262 86 C262 96 56 96 56 86" fill="none" stroke="var(--purple)" stroke-width="1.6" stroke-dasharray="3 3"/>',
        'Power cycle of 7 repeats every 4 steps: 7, 9, 3, 1'
      );
    case 'hcf-lcm':
      return svgWrap(
        '<circle cx="122" cy="56" r="40" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.8" opacity=".8"/>' +
        '<circle cx="172" cy="56" r="40" fill="#dcf3e4" stroke="#1d663c" stroke-width="1.8" opacity=".75"/>' +
        '<text x="98" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">24</text><text x="98" y="66" text-anchor="middle" font-size="10" fill="var(--muted)">2³×3</text>' +
        '<text x="147" y="48" text-anchor="middle" font-size="10" font-weight="800" fill="var(--purple)">HCF</text><text x="147" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="var(--purple)">12</text>' +
        '<text x="196" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">36</text><text x="196" y="66" text-anchor="middle" font-size="10" fill="var(--muted)">2²×3²</text>' +
        '<text x="266" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="var(--muted)">LCM</text><text x="266" y="68" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)">72</text>',
        'Venn overlap showing HCF 12 and LCM 72 of 24 and 36'
      );
    case 'percentages':
      return svgWrap(
        '<text x="20" y="25" font-size="11" font-weight="700" fill="var(--muted)">100% BAR BENCHMARKS</text>' +
        '<rect x="20" y="34" width="280" height="26" rx="5" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<rect x="20" y="34" width="140" height="26" rx="5" fill="var(--tintSoft)" stroke="var(--purple)"/>' +
        '<rect x="160" y="34" width="70" height="26" fill="#dcf3e4" stroke="#1d663c"/>' +
        '<rect x="230" y="34" width="35" height="26" fill="#fff0db" stroke="#b45309"/>' +
        '<text x="90" y="51" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accentInk)">50% (1/2)</text>' +
        '<text x="195" y="51" text-anchor="middle" font-size="11" font-weight="700" fill="#1d663c">25% (1/4)</text>' +
        '<text x="247" y="51" text-anchor="middle" font-size="10" font-weight="700" fill="#9a4606">12.5%</text>' +
        '<text x="20" y="84" font-size="11" fill="var(--muted)">10% = 1 decimal left · 5% = half of 10% · x% of y = y% of x</text>',
        'Percentage bar split into 50%, 25%, and 12.5% benchmarks'
      );
    case 'profit-loss':
      return svgWrap(
        '<line x1="26" y1="62" x2="294" y2="62" stroke="var(--line)" stroke-width="2"/>' +
        '<circle cx="70" cy="62" r="7" fill="var(--purple)"/><text x="70" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">CP ₹100</text><text x="70" y="86" text-anchor="middle" font-size="10" fill="var(--muted)">Cost Base</text>' +
        '<circle cx="176" cy="62" r="7" fill="#1d663c"/><text x="176" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="#1d663c">SP ₹120</text><text x="176" y="86" text-anchor="middle" font-size="10" fill="#1d663c">+20% Profit</text>' +
        '<circle cx="258" cy="62" r="7" fill="#b45309"/><text x="258" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">MP ₹150</text><text x="258" y="86" text-anchor="middle" font-size="10" fill="#b45309">20% Off → SP</text>',
        'Cost Price ₹100, Selling Price ₹120, Marked Price ₹150 scale'
      );
    case 'interest':
      return svgWrap(
        '<text x="20" y="22" font-size="11" font-weight="700" fill="var(--muted)">SI vs CI ON ₹1,000 AT 10%</text>' +
        '<rect x="20" y="34" width="120" height="22" rx="4" fill="var(--surfaceAlt)" stroke="var(--line)"/><rect x="20" y="34" width="60" height="22" rx="4" fill="var(--tintSoft)"/><text x="150" y="49" font-size="11" fill="var(--ink)">Yr 1: SI ₹100 = CI ₹100</text>' +
        '<rect x="20" y="66" width="132" height="22" rx="4" fill="var(--surfaceAlt)" stroke="var(--line)"/><rect x="20" y="66" width="120" height="22" rx="4" fill="var(--tintSoft)"/><rect x="140" y="66" width="12" height="22" fill="#dcf3e4" stroke="#1d663c"/><text x="160" y="81" font-size="11" fill="var(--ink)">Yr 2: SI ₹100 · CI ₹110</text>',
        'Simple vs Compound Interest comparison over 2 years'
      );
    case 'ratios':
      return svgWrap(
        '<text x="24" y="28" font-size="11" font-weight="700" fill="var(--muted)">MERGING A:B = 2:3 AND B:C = 4:5</text>' +
        '<rect x="24" y="40" width="70" height="24" rx="5" fill="var(--tintSoft)" stroke="var(--purple)"/><text x="59" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accentInk)">A = 8</text>' +
        '<rect x="104" y="40" width="104" height="24" rx="5" fill="#dcf3e4" stroke="#1d663c"/><text x="156" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#1d663c">B = 12 (3×4)</text>' +
        '<rect x="218" y="40" width="80" height="24" rx="5" fill="#fff0db" stroke="#b45309"/><text x="258" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#9a4606">C = 15</text>' +
        '<text x="24" y="86" font-size="11" fill="var(--muted)">Scale both ratios so the common letter B matches at 12.</text>',
        'Ratio scaling diagram merging A:B and B:C into 8:12:15'
      );
    case 'averages':
      return svgWrap(
        '<line x1="24" y1="54" x2="296" y2="54" stroke="var(--purple)" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<text x="296" y="46" text-anchor="end" font-size="10" font-weight="700" fill="var(--purple)">AVG = 22</text>' +
        [14, 18, 22, 26, 30].map((v, i) => {
          const h = v * 1.8;
          return '<rect x="' + (36 + i * 50) + '" y="' + (94 - h) + '" width="30" height="' + h + '" rx="4" fill="' + (v === 22 ? 'var(--purple)' : 'var(--tintSoft)') + '" stroke="var(--accentBorder)"/>' +
            '<text x="' + (51 + i * 50) + '" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">' + v + '</text>';
        }).join(''),
        'Evenly spaced numbers 14 to 30 balancing at midpoint 22'
      );
    case 'tsd':
      return svgWrap(
        '<polygon points="72,18 22,94 122,94" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="2"/>' +
        '<line x1="47" y1="56" x2="97" y2="56" stroke="var(--purple)" stroke-width="1.4"/><line x1="72" y1="56" x2="72" y2="94" stroke="var(--purple)" stroke-width="1.4"/>' +
        '<text x="72" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accentInk)">D</text><text x="51" y="82" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accentInk)">S</text><text x="93" y="82" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accentInk)">T</text>' +
        '<rect x="148" y="30" width="90" height="20" rx="4" fill="var(--purple)"/><text x="193" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">Train (L₁)</text>' +
        '<rect x="238" y="48" width="66" height="16" rx="3" fill="var(--surfaceAlt)" stroke="var(--line)"/><text x="271" y="60" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)">Platform (L₂)</text>' +
        '<text x="226" y="86" text-anchor="middle" font-size="10.5" fill="var(--muted)">Cross distance = L₁ + L₂</text>',
        'Distance-Speed-Time triangle and train crossing platform distance'
      );
    case 'time-work':
      return svgWrap(
        '<text x="24" y="24" font-size="11" font-weight="700" fill="var(--muted)">LCM UNIT METHOD (A=12d, B=18d → Total = 36 units)</text>' +
        '<rect x="24" y="36" width="272" height="20" rx="5" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<rect x="24" y="36" width="163" height="20" rx="5" fill="var(--tintSoft)" stroke="var(--purple)"/><rect x="187" y="36" width="109" height="20" rx="5" fill="#dcf3e4" stroke="#1d663c"/>' +
        '<text x="105" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accentInk)">A: 3 units/day</text><text x="241" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d663c">B: 2 units/day</text>' +
        '<text x="24" y="82" font-size="11.5" font-weight="700" fill="var(--ink)">Together: 5 units/day → 36 ÷ 5 = 7.2 days</text>',
        'LCM unit bar showing A doing 3 units/day and B doing 2 units/day'
      );
    case 'mixtures':
      return svgWrap(
        '<text x="58" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">Cheap (c=30)</text>' +
        '<text x="262" y="28" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">Dear (d=50)</text>' +
        '<circle cx="160" cy="56" r="18" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.8"/>' +
        '<text x="160" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="var(--accentInk)">m=38</text>' +
        '<line x1="76" y1="34" x2="144" y2="50" stroke="var(--muted)" stroke-width="1.5"/><line x1="176" y1="62" x2="244" y2="80" stroke="var(--purple)" stroke-width="1.6"/>' +
        '<line x1="244" y1="34" x2="176" y2="50" stroke="var(--muted)" stroke-width="1.5"/><line x1="144" y1="62" x2="76" y2="80" stroke="#1d663c" stroke-width="1.6"/>' +
        '<text x="58" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="#1d663c">d − m = 12</text>' +
        '<text x="262" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="var(--purple)">m − c = 8</text>',
        'Alligation cross showing ratio (50-38):(38-30) = 12:8 = 3:2'
      );
    case 'algebra':
      return svgWrap(
        '<rect x="18" y="16" width="284" height="80" rx="8" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<text x="32" y="40" font-size="11.5" font-weight="700" fill="var(--purple)">IF x + 1/x = k</text>' +
        '<text x="32" y="62" font-size="12" font-weight="700" fill="var(--ink)">x² + 1/x² = k² − 2</text>' +
        '<text x="32" y="82" font-size="12" font-weight="700" fill="var(--ink)">x³ + 1/x³ = k³ − 3k</text>' +
        '<line x1="172" y1="24" x2="172" y2="88" stroke="var(--line)"/>' +
        '<text x="186" y="40" font-size="11" font-weight="700" fill="#1d663c">ax² + bx + c = 0</text>' +
        '<text x="186" y="62" font-size="11.5" fill="var(--ink)">α + β = −b / a</text>' +
        '<text x="186" y="82" font-size="11.5" fill="var(--ink)">α × β = c / a</text>',
        'Key algebra reciprocal identities and quadratic root sum/product'
      );
    case 'probability':
      return svgWrap(
        '<text x="24" y="24" font-size="11" font-weight="700" fill="var(--muted)">2-COIN SAMPLE SPACE (4 EQUAL OUTCOMES)</text>' +
        ['HH', 'HT', 'TH', 'TT'].map((s, i) =>
          '<rect x="' + (24 + i * 70) + '" y="36" width="58" height="38" rx="7" fill="' + (s === 'TT' ? 'var(--surfaceAlt)' : 'var(--tintSoft)') + '" stroke="' + (s === 'TT' ? 'var(--line)' : 'var(--purple)') + '"/>' +
          '<text x="' + (53 + i * 70) + '" y="59" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">' + s + '</text>'
        ).join('') +
        '<text x="24" y="96" font-size="11" fill="var(--muted)">P(at least 1 Head) = 1 − P(TT) = 3/4</text>',
        'Two-coin sample space HH, HT, TH, TT'
      );
    case 'mensuration':
      return svgWrap(
        '<rect x="24" y="26" width="60" height="54" rx="4" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.8"/>' +
        '<circle cx="136" cy="53" r="27" fill="#dcf3e4" stroke="#1d663c" stroke-width="1.8"/>' +
        '<line x1="136" y1="53" x2="163" y2="53" stroke="#1d663c" stroke-width="1.6"/>' +
        '<text x="54" y="96" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">L × B</text>' +
        '<text x="136" y="96" text-anchor="middle" font-size="10" font-weight="700" fill="#1d663c">πr²</text>' +
        '<ellipse cx="238" cy="30" rx="28" ry="8" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.6"/>' +
        '<line x1="210" y1="30" x2="210" y2="76" stroke="var(--purple)" stroke-width="1.6"/><line x1="266" y1="30" x2="266" y2="76" stroke="var(--purple)" stroke-width="1.6"/>' +
        '<path d="M210 76 A28 8 0 0 0 266 76" fill="none" stroke="var(--purple)" stroke-width="1.6"/>' +
        '<text x="238" y="96" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accentInk)">πr²h (Cyl)</text>',
        '2D rectangle, circle, and 3D cylinder mensuration shapes'
      );
    case 'geometry':
      return svgWrap(
        '<circle cx="72" cy="56" r="36" fill="var(--surfaceAlt)" stroke="var(--purple)" stroke-width="1.8"/>' +
        '<line x1="72" y1="56" x2="108" y2="56" stroke="var(--purple)" stroke-width="1.8"/>' +
        '<line x1="108" y1="16" x2="108" y2="96" stroke="#1d663c" stroke-width="2"/>' +
        '<rect x="98" y="46" width="10" height="10" fill="none" stroke="#1d663c" stroke-width="1.4"/>' +
        '<circle cx="72" cy="56" r="3" fill="var(--purple)"/>' +
        '<text x="128" y="44" font-size="11" font-weight="700" fill="var(--ink)">Radius ⊥ Tangent = 90°</text>' +
        '<text x="128" y="64" font-size="10.5" fill="var(--muted)">Same arc: central = 2 × inscribed</text>' +
        '<text x="128" y="82" font-size="10.5" fill="var(--muted)">Similar triangles: A₁/A₂ = (s₁/s₂)²</text>',
        'Circle tangent perpendicular to radius at 90 degrees'
      );
    case 'number-series':
      return svgWrap(
        [2, 5, 10, 17, 26, '?'].map((n, i) =>
          '<rect x="' + (16 + i * 49) + '" y="22" width="38" height="32" rx="6" fill="' + (n === '?' ? 'var(--purple)' : 'var(--surfaceAlt)') + '" stroke="var(--line)"/>' +
          '<text x="' + (35 + i * 49) + '" y="43" text-anchor="middle" font-size="13" font-weight="800" fill="' + (n === '?' ? '#fff' : 'var(--ink)') + '">' + n + '</text>'
        ).join('') +
        ['+3', '+5', '+7', '+9', '+11'].map((d, i) =>
          '<text x="' + (59 + i * 49) + '" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="var(--purple)">' + d + '</text>'
        ).join('') +
        '<text x="160" y="98" text-anchor="middle" font-size="10.5" fill="var(--muted)">Second difference is +2 each step → 26 + 11 = 37</text>',
        'Second-order difference sequence 2, 5, 10, 17, 26, 37'
      );
    case 'clocks-calendars':
      return svgWrap(
        '<circle cx="64" cy="56" r="38" fill="var(--surfaceAlt)" stroke="var(--purple)" stroke-width="2"/>' +
        '<line x1="64" y1="56" x2="90" y2="41" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/><line x1="64" y1="56" x2="92" y2="72" stroke="var(--purple)" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="64" cy="56" r="3" fill="var(--purple)"/>' +
        '<text x="122" y="38" font-size="11.5" font-weight="700" fill="var(--ink)">1 hour sector = 30°</text>' +
        '<text x="122" y="56" font-size="11" fill="var(--muted)">θ = |30H − 5.5M|</text>' +
        '<text x="122" y="76" font-size="11" fill="var(--muted)">Normal yr = 1 odd day · Leap = 2</text>',
        'Analog clock angle diagram and calendar odd-day rules'
      );
    case 'coding-directions':
      return svgWrap(
        '<line x1="68" y1="18" x2="68" y2="94" stroke="var(--line)" stroke-width="1.6"/><line x1="30" y1="56" x2="106" y2="56" stroke="var(--line)" stroke-width="1.6"/>' +
        '<text x="68" y="14" text-anchor="middle" font-size="11" font-weight="800" fill="var(--purple)">N</text><text x="68" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="var(--muted)">S</text>' +
        '<text x="115" y="60" font-size="11" font-weight="800" fill="var(--muted)">E</text><text x="18" y="60" font-size="11" font-weight="800" fill="var(--muted)">W</text>' +
        '<path d="M162 84 L162 34 L228 34 Z" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.8"/>' +
        '<text x="150" y="62" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--ink)">3</text><text x="195" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">4</text>' +
        '<text x="206" y="70" font-size="11" font-weight="800" fill="var(--purple)">5</text><text x="244" y="60" font-size="10.5" fill="var(--muted)">3-4-5 right</text><text x="244" y="74" font-size="10.5" fill="var(--muted)">triangle</text>',
        'Compass directions and 3-4-5 Pythagoras shortest distance'
      );
    case 'deduction':
      return svgWrap(
        '<circle cx="106" cy="56" r="40" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.8"/><circle cx="94" cy="60" r="21" fill="var(--surface)" stroke="var(--purple)" stroke-width="1.6"/>' +
        '<circle cx="152" cy="56" r="34" fill="#dcf3e4" stroke="#1d663c" stroke-width="1.8" opacity=".65"/>' +
        '<text x="94" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">Pens</text><text x="110" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accentInk)">Blue</text><text x="164" y="59" text-anchor="middle" font-size="10" font-weight="700" fill="#1d663c">Plastic</text>' +
        '<text x="206" y="48" font-size="10.5" font-weight="700" fill="var(--ink)">All Pens are Blue.</text><text x="206" y="64" font-size="10.5" fill="var(--muted)">Some Blue are Plastic.</text><text x="206" y="80" font-size="10.5" fill="#b91c1c">≠ All Pens are Plastic</text>',
        'Venn diagram showing All A are B and Some B are C'
      );
    case 'data-sufficiency':
      return svgWrap(
        '<rect x="18" y="18" width="90" height="32" rx="6" fill="var(--tintSoft)" stroke="var(--purple)"/><text x="63" y="38" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accentInk)">Test I Alone</text>' +
        '<rect x="118" y="18" width="90" height="32" rx="6" fill="#dcf3e4" stroke="#1d663c"/><text x="163" y="38" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d663c">Test II Alone</text>' +
        '<rect x="218" y="18" width="84" height="32" rx="6" fill="#fff0db" stroke="#b45309"/><text x="260" y="38" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9a4606">Combine I+II</text>' +
        '<text x="160" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">1 unique answer = Sufficient</text>' +
        '<text x="160" y="92" text-anchor="middle" font-size="10.5" fill="var(--muted)">Multiple answers (like ±5) = NOT Sufficient</text>',
        'Data Sufficiency 3-step decision flow: I alone, II alone, Combine'
      );
    case 'word-relations':
      return svgWrap(
        '<rect x="20" y="24" width="124" height="30" rx="6" fill="var(--tintSoft)" stroke="var(--purple)"/><text x="82" y="43" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">Painter : Brush</text>' +
        '<text x="160" y="43" text-anchor="middle" font-size="13" font-weight="800" fill="var(--purple)">::</text>' +
        '<rect x="176" y="24" width="124" height="30" rx="6" fill="#dcf3e4" stroke="#1d663c"/><text x="238" y="43" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d663c">Carpenter : Hammer</text>' +
        '<text x="160" y="82" text-anchor="middle" font-size="11" fill="var(--muted)">Keep relation order and part of speech identical.</text>',
        'Word analogy bridge Painter:Brush :: Carpenter:Hammer'
      );
    case 'grammar-spot':
      return svgWrap(
        '<rect x="20" y="20" width="280" height="72" rx="8" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<text x="34" y="44" font-size="12" font-weight="700" fill="var(--ink)">Each of the players  [ has / <tspan fill="#b91c1c" text-decoration="line-through">have</tspan> ]  a jersey.</text>' +
        '<text x="34" y="68" font-size="10.5" fill="var(--muted)">The subject is "Each", so use "has".</text>',
        'Subject-verb agreement example highlighting singular subject Each'
      );
    case 'para-jumbles':
      return svgWrap(
        ['1. Opener', '2. Noun → Pronoun', '3. Pivot', '4. Result'].map((t, i) =>
          '<rect x="' + (14 + i * 75) + '" y="26" width="68" height="36" rx="6" fill="' + (i === 0 ? 'var(--tintSoft)' : 'var(--surfaceAlt)') + '" stroke="' + (i === 0 ? 'var(--purple)' : 'var(--line)') + '"/>' +
          '<text x="' + (48 + i * 75) + '" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink)">' + t + '</text>'
        ).join('') +
        '<text x="160" y="86" text-anchor="middle" font-size="10.5" fill="var(--muted)">Full Name → Acronym · Cause → "Therefore / Thus" → Effect</text>',
        'Four-step paragraph sequence: Opener, Noun-Pronoun link, Pivot, Result'
      );
    case 'reading-comp':
      return svgWrap(
        '<rect x="18" y="18" width="284" height="76" rx="8" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<text x="32" y="40" font-size="11" font-weight="700" fill="var(--purple)">MAIN IDEA = Whole Passage Theme</text>' +
        '<text x="32" y="60" font-size="11" font-weight="700" fill="#1d663c">INFERENCE = 100% Text-Supported</text>' +
        '<text x="32" y="80" font-size="10.5" fill="#b91c1c">TRAP: Extreme words ("always / never / proves")</text>',
        'Reading comprehension strategy: Main Idea, Valid Inference, Avoid Extremes'
      );
    case 'spatial-mirror':
      return svgWrap(
        '<rect x="28" y="22" width="60" height="60" rx="4" fill="var(--tintSoft)" stroke="var(--purple)" stroke-width="1.8"/>' +
        '<line x1="48" y1="22" x2="48" y2="82" stroke="var(--purple)" stroke-dasharray="3 2"/><line x1="68" y1="22" x2="68" y2="82" stroke="var(--purple)" stroke-dasharray="3 2"/>' +
        '<line x1="28" y1="42" x2="88" y2="42" stroke="var(--purple)" stroke-dasharray="3 2"/><line x1="28" y1="62" x2="88" y2="62" stroke="var(--purple)" stroke-dasharray="3 2"/>' +
        '<text x="116" y="38" font-size="11" font-weight="700" fill="var(--ink)">3×3×3 Painted Cube (27)</text>' +
        '<text x="116" y="56" font-size="10.5" fill="var(--muted)">3 faces (corners): 8 · 2 faces (edges): 12</text>' +
        '<text x="116" y="74" font-size="10.5" fill="var(--muted)">1 face (centers): 6 · 0 faces (core): 1</text>',
        '3x3x3 painted cube breakdown: 8 corners, 12 edges, 6 centers, 1 hidden core'
      );
    case 'data-interpretation':
      return svgWrap(
        '<rect x="24" y="16" width="272" height="80" rx="6" fill="var(--surfaceAlt)" stroke="var(--line)"/>' +
        '<line x1="24" y1="42" x2="296" y2="42" stroke="var(--line)"/><line x1="114" y1="16" x2="114" y2="96" stroke="var(--line)"/><line x1="205" y1="16" x2="205" y2="96" stroke="var(--line)"/>' +
        '<text x="69" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)">Quarter</text><text x="159" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)">Example sales</text><text x="250" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--muted)">Share of total</text>' +
        '<text x="69" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">Q1</text><text x="159" y="62" text-anchor="middle" font-size="11" fill="var(--ink)">₹40k</text><text x="250" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--purple)">40%</text>' +
        '<text x="69" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">Q2</text><text x="159" y="84" text-anchor="middle" font-size="11" fill="var(--ink)">₹60k</text><text x="250" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#1d663c">60%</text>',
        'Example table showing share of total sales across two quarters'
      );
    default:
      return '';
  }
}

function rngFor(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeChoiceSet(correctStr, distractors, rand) {
  const uniq = [correctStr];
  for (const d of distractors) {
    if (!uniq.includes(d)) uniq.push(d);
    if (uniq.length === 4) break;
  }
  if (uniq.length < 4) throw new Error('A drill needs four distinct answer choices');
  const order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const choices = order.map(idx => uniq[idx]);
  return { choices, ans: order.indexOf(0) };
}

function generateDynamicQuestion(chId, tier, slot, seed) {
  const rand = rngFor(seed + slot * 97 + tier * 53);
  if (tier === 3) return null;
  if (tier === 2 && !['mixtures', 'algebra', 'percentages', 'number-system', 'clocks-calendars'].includes(chId)) return null;
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  if (chId === 'number-system' && slot === 0) {
    const base = pick([2, 3, 7, 8]);
    const exp = pick([17, 22, 27, 31, 35]);
    const rem = exp % 4 || 4;
    const u = Math.pow(base, rem) % 10;
    const cs = makeChoiceSet(String(u), ['1', '3', '7', '9', '2', '4', '6', '8'], rand);
    return { q: `What is the unit digit of ${base}^${exp}?`, ...cs, explain: `Cycle of ${base} has period 4. ${exp} ÷ 4 gives remainder ${exp % 4 || 0} (power ${rem}), so unit digit is ${u}.` };
  }
  if (chId === 'hcf-lcm' && slot === 0) {
    const h = pick([4, 6, 8, 12]), m1 = pick([2, 3, 5]), m2 = pick([3, 4, 7]);
    if (m1 !== m2) {
      const a = h * m1, b = h * m2, g = gcd(a, b), l = (a * b) / g;
      const cs = makeChoiceSet(String(b), [String(b + h), String(Math.max(h, b - h)), String(b + 2 * h)], rand);
      return { q: `HCF and LCM of two numbers are ${g} and ${l}. If one number is ${a}, find the other.`, ...cs, explain: `(${g} × ${l}) / ${a} = ${b}.` };
    }
  }
  if (chId === 'percentages') {
    if (slot === 0 && tier === 1) {
      const pct = pick([15, 25, 30, 35, 45]);
      const base = pick([120, 160, 200, 240, 320, 400]);
      const val = (pct * base) / 100;
      const cs = makeChoiceSet(String(val), [String(val - 8), String(val + 6), String(val + 12)], rand);
      return { q: `What is ${pct}% of ${base}?`, ...cs, explain: `${pct}% of ${base} = (${pct} × ${base}) / 100 = ${val}.` };
    }
    if (slot === 0 && tier === 2) {
      const a = pick([10, 20, 30]);
      const net = (a * a) / 100;
      const cs = makeChoiceSet(`${net}% decrease`, ['No change', `${a}% decrease`, `${net}% increase`], rand);
      return { q: `A price rises by ${a}% and then drops by ${a}%. What is the net change?`, ...cs, explain: `Successive +${a}% and −${a}% yields a net loss of (${a}² / 100)% = ${net}% decrease.` };
    }
  }
  if (chId === 'profit-loss' && slot === 0) {
    const cp = pick([400, 500, 600, 800]), pct = pick([15, 20, 25, 30]);
    const sp = cp + (cp * pct) / 100;
    const cs = makeChoiceSet(`${pct}%`, [`${pct - 5}%`, `${pct + 5}%`, `${pct + 10}%`], rand);
    return { q: `An item bought for ₹${cp} is sold for ₹${sp}. What is the profit percentage?`, ...cs, explain: `Profit = ₹${sp - cp} on ₹${cp} cost → (${sp - cp}/${cp}) × 100 = ${pct}%.` };
  }
  if (chId === 'interest' && slot === 0) {
    const p = pick([2000, 3000, 4000, 5000]), r = pick([5, 6, 8, 10]), t = pick([2, 3]);
    const si = (p * r * t) / 100;
    const cs = makeChoiceSet(`₹${si}`, [`₹${si - 40}`, `₹${si + 40}`, `₹${si + 80}`], rand);
    return { q: `Find the simple interest on ₹${p.toLocaleString('en-IN')} at ${r}% p.a. for ${t} years.`, ...cs, explain: `SI = (${p} × ${r} × ${t}) / 100 = ₹${si}.` };
  }
  if (chId === 'ratios' && slot === 0) {
    const a = pick([2, 3, 4]), b = pick([5, 7]), k = pick([20, 30, 40, 50]);
    const total = (a + b) * k, larger = Math.max(a, b) * k;
    const cs = makeChoiceSet(String(larger), [String(Math.min(a, b) * k), String(larger + k), String(larger - 20), String(total + k)], rand);
    return { q: `Divide ${total} in the ratio ${a} : ${b}. What is the larger share?`, ...cs, explain: `Total parts = ${a + b}. 1 part = ${k}. Larger = ${Math.max(a, b)} × ${k} = ${larger}.` };
  }
  if (chId === 'averages' && slot === 0) {
    const start = pick([10, 12, 16, 20]), step = pick([3, 4, 6]);
    const nums = [0, 1, 2, 3, 4].map(i => start + i * step), mid = nums[2];
    const cs = makeChoiceSet(String(mid), [String(mid - step), String(mid + step), String(mid + 2)], rand);
    return { q: `What is the average of ${nums.slice(0, 4).join(', ')}, and ${nums[4]}?`, ...cs, explain: `Evenly spaced by ${step}, so the middle value (${mid}) is the average.` };
  }
  if (chId === 'tsd' && slot === 0) {
    const mps = pick([10, 15, 20, 25, 30]), kmh = (mps * 18) / 5;
    const cs = makeChoiceSet(`${mps} m/s`, [`${mps - 3} m/s`, `${mps + 3} m/s`, `${mps + 5} m/s`], rand);
    return { q: `Convert ${kmh} km/h into metres per second (m/s).`, ...cs, explain: `${kmh} × (5 / 18) = ${mps} m/s.` };
  }
  if (chId === 'time-work' && slot === 0) {
    const [a, b] = pick([[10, 15], [12, 24], [15, 30], [20, 30]]);
    const ans = (a * b) / (a + b);
    const cs = makeChoiceSet(`${ans} days`, [`${ans - 2} days`, `${ans + 2} days`, `${ans + 4} days`], rand);
    return { q: `A finishes a job in ${a} days and B in ${b} days. Working together, how many days will they take?`, ...cs, explain: `(${a} × ${b}) / (${a} + ${b}) = ${ans} days.` };
  }
  if (chId === 'mixtures' && slot === 0 && tier >= 2) {
    const c = pick([20, 30]), d = pick([50, 60]), m = pick([35, 40]);
    if (m > c && m < d) {
      const g = gcd(d - m, m - c);
      const rStr = `${(d - m) / g} : ${(m - c) / g}`;
      const rev = `${(m - c) / g} : ${(d - m) / g}`;
      const cs = makeChoiceSet(rStr, [rev === rStr ? '2 : 5' : rev, '1 : 2', '3 : 4', '4 : 5', '5 : 6'], rand);
      return { q: `In what ratio should ₹${c}/kg and ₹${d}/kg rice be mixed to get a ₹${m}/kg blend?`, ...cs, explain: `Alligation: (${d} − ${m}) : (${m} − ${c}) = ${d - m} : ${m - c} = ${rStr}.` };
    }
  }
  if (chId === 'algebra' && slot === 0 && tier >= 2) {
    const k = pick([3, 4, 5, 6, 7]);
    const val = k * k - 2;
    const cs = makeChoiceSet(String(val), [String(k * k), String(k * k + 2), String(val - 4)], rand);
    return { q: `If x + 1/x = ${k}, find x² + 1/x².`, ...cs, explain: `x² + 1/x² = ${k}² − 2 = ${k * k} − 2 = ${val}.` };
  }
  if (chId === 'mensuration' && slot === 0) {
    const r = pick([7, 14]);
    const area = (22 / 7) * r * r;
    const cs = makeChoiceSet(`${area} cm²`, [`${area / 2} cm²`, `${area + 44} cm²`, `${area - 22} cm²`], rand);
    return { q: `Find the area of a circle of radius ${r} cm (use π = 22/7).`, ...cs, explain: `(22/7) × ${r} × ${r} = ${area} cm².` };
  }
  if (chId === 'number-series' && slot === 0) {
    const a = pick([3, 5, 7, 9]), d = pick([6, 7, 8, 9]);
    const seq = [0, 1, 2, 3].map(i => a + i * d), ansVal = a + 4 * d;
    const cs = makeChoiceSet(String(ansVal), [String(ansVal - 2), String(ansVal + 2), String(ansVal + d)], rand);
    return { q: `Find the next number: ${seq.join(', ')}, ?`, ...cs, explain: `Each step adds ${d}: ${seq[3]} + ${d} = ${ansVal}.` };
  }
  if (chId === 'clocks-calendars' && slot === 0) {
    const h = pick([2, 4, 5, 7, 8]), m = pick([10, 20, 40]);
    const raw = Math.abs(30 * h - 5.5 * m), ang = raw > 180 ? 360 - raw : raw;
    const cs = makeChoiceSet(`${ang}°`, [`${Math.abs(ang - 15)}°`, `${ang + 10}°`, `${ang + 20}°`], rand);
    return { q: `What is the smaller angle between clock hands at ${h}:${m}?`, ...cs, explain: `|30×${h} − 5.5×${m}| = ${raw}°${raw > 180 ? ` → 360 − ${raw} = ${ang}°` : ''}.` };
  }
  return null;
}

function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) { [x, y] = [y, x % y]; }
  return x || 1;
}

export function buildLevelDrill(chapterId, tier = 1, attempt = 0) {
  const ch = chapterById(chapterId);
  const t = [1, 2, 3].includes(Number(tier)) ? Number(tier) : 1;
  const base = ch.levels[t] || ch.levels[1];
  if (!attempt) return base.map(q => ({ ...q }));
  const seed = (attempt * 7919) + (t * 313) + ch.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const rand = rngFor(seed);
  const questions = base.map((baseQ, idx) => {
    const generated = generateDynamicQuestion(ch.id, t, idx, seed);
    if (generated) return generated;
    return { ...baseQ, ...makeChoiceSet(baseQ.choices[baseQ.ans], baseQ.choices, rand) };
  });
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }
  return questions;
}

export function buildChapterDrill(chapterId, attempt = 0) {
  return buildLevelDrill(chapterId, 1, attempt);
}

export function buildMixedAptitudeQuiz(seed = 1) {
  const rand = rngFor(seed);
  const byPillar = aptitudePillars.map(p => chaptersForPillar(p.id));
  const first = pickFrom(byPillar[0], rand);
  const picks = [
    first,
    pickFrom(byPillar[0].filter(ch => ch !== first), rand),
    pickFrom(byPillar[1], rand),
    pickFrom(byPillar[2], rand),
    pickFrom(byPillar[3], rand)
  ];
  return picks.map((ch, idx) => {
    const tier = idx % 2 === 0 ? 2 : 1;
    const dyn = generateDynamicQuestion(ch.id, tier, 0, seed + idx * 31);
    const pool = ch.levels[tier] || ch.levels[1];
    const q = dyn || pool[Math.floor(rand() * pool.length)];
    return { ...q, topicTitle: ch.title, chapterId: ch.id, skillId: ch.skillId };
  });
}

function pickFrom(arr, rand) {
  return arr[Math.floor(rand() * arr.length)];
}

export function chapterById(id) {
  return aptitudeChapters.find(c => c.id === id) || aptitudeChapters[0];
}

export function chaptersForPillar(pillarId) {
  return pillarId === 'all' ? aptitudeChapters : aptitudeChapters.filter(c => c.pillar === pillarId);
}

export function recommendedChapterForSkill(skillId, readMap = {}, drillsMap = {}) {
  const matches = aptitudeChapters.filter(c => c.skillId === skillId);
  if (!matches.length) return aptitudeChapters[0];
  return matches.find(c => !readMap[c.id] || !(drillsMap[c.id]?.best >= 4)) || matches[0];
}

export function levelKey(chapterId, tier) {
  return chapterId + ':' + tier;
}

export function ensureAptitudeState(state) {
  state.aptitude ??= { read: {}, bookmarks: {}, drills: {}, levels: {} };
  state.aptitude.read ??= {};
  state.aptitude.bookmarks ??= {};
  state.aptitude.drills ??= {};
  state.aptitude.levels ??= {};
  return state.aptitude;
}

export function isLevelUnlocked(state, chapterId, tier) {
  if (tier <= 1) return true;
  const apt = ensureAptitudeState(state);
  const prev = apt.levels[levelKey(chapterId, tier - 1)];
  if (prev && ((prev.stars || 0) >= 1 || (prev.best || 0) >= 3)) return true;
  if (tier === 2 && (apt.drills[chapterId]?.best || 0) >= 3) return true;
  return false;
}

export function starsForDrill(score, total = 5, tier = 1, sec = 0) {
  if (score < 3) return 0;
  if (score === total) {
    if (tier === 3 && sec > 240) return 2;
    return 3;
  }
  return score >= 4 ? 2 : 1;
}

export function aptitudeSummary(state) {
  const apt = ensureAptitudeState(state);
  const total = aptitudeChapters.length;
  const totalLevels = total * 3;
  const maxStars = totalLevels * 3;
  const readCount = aptitudeChapters.filter(c => apt.read[c.id]).length;
  const bookmarkCount = aptitudeChapters.filter(c => apt.bookmarks[c.id]).length;
  let levelsCleared = 0, starsEarned = 0;
  for (const ch of aptitudeChapters) {
    for (const t of [1, 2, 3]) {
      const rec = apt.levels[levelKey(ch.id, t)];
      const legacyPass = t === 1 && !rec && (apt.drills[ch.id]?.best || 0) >= 3;
      const st = rec ? (rec.stars || 0) : (legacyPass ? (apt.drills[ch.id].best >= 5 ? 3 : apt.drills[ch.id].best >= 4 ? 2 : 1) : 0);
      if (st > 0) levelsCleared++;
      starsEarned += st;
    }
  }
  const drillsPassed = aptitudeChapters.filter(c => (apt.drills[c.id]?.best || 0) >= 3 || (apt.levels[levelKey(c.id, 1)]?.stars || 0) > 0).length;
  return { total, totalLevels, maxStars, readCount, bookmarkCount, drillsPassed, levelsCleared, starsEarned };
}
