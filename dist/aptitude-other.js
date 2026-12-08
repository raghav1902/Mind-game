/* 11 Logical Reasoning, Verbal Ability & Visual/Data Chapters with 3 Progressive Exam Tiers */

const planetRotations = {
  caption: 'Rotation periods · NASA Mars Facts (rounded)',
  sourceUrl: 'https://science.nasa.gov/mars/facts/',
  headers: ['Planet', 'Hours per rotation'],
  rows: [['Earth', '23.9'], ['Mars', '24.6']]
};
const quarterlySales = {
  caption: 'Practice dataset · Units sold',
  headers: ['Region', 'Q1', 'Q2'],
  rows: [['North', '120', '150'], ['South', '80', '100'], ['West', '100', '150']]
};
const factoryOutput = {
  caption: 'Practice dataset · Factory production',
  headers: ['Plant', '2024 units', '2025 units', 'Defect rate'],
  rows: [['A', '400', '500', '4%'], ['B', '600', '660', '5%']]
};

export const otherChapters = [
  {
    id: 'number-series',
    pillar: 'logic',
    skillId: 'math',
    title: 'Number Series & Sequences',
    subtitle: "Write the gaps between numbers first",
    readTime: '2 min',
    practiceLink: { world: 0, mechanic: 0, label: 'Play Missing Numbers' },
    concept: [
      "Subtract each number from the next and write the gaps underneath.",
      "Patterns jump out fast.",
      "If the gaps grow steadily (like +2, +4, +6, +8) or alternate between two rules, you will spot the next number right away."
    ],
    noteTitle: "Spotting a wrong number",
    keyIdea: "One wrong number in a series breaks both gaps around it — the gap before it and the gap after it.",
    trap: "Always test your rule on the first two or three numbers, not just the last two.",
    formulas: [
      { name: 'Arithmetic Progression (AP)', expr: 'aₙ = a₁ + (n − 1) × d', note: 'Constant gap d between neighbours.' },
      { name: 'Geometric Progression (GP)', expr: 'aₙ = a₁ × r^(n−1)', note: 'Constant ratio r between neighbours.' },
      { name: 'Equal-Jump Blank', expr: 'Step = (End − Start) / Gap Count', note: '2 equal steps from 10 to 18 ⇒ step = (18−10)/2 = 4.' }
    ],
    examples: [
    {
        "q": "Continue 11, 15, 22, 32, …",
        "steps": [
            "The gaps are 4, 7, 10, increasing by 3.",
            "The next gap is 13. Add it to 32."
        ],
        "ans": "45"
    },
    {
        "q": "Continue the alternating row 8, 50, 12, 47, 16, 44, …",
        "steps": [
            "Odd positions go up by 4. Even positions fall by 3.",
            "The blank occupies the next odd position."
        ],
        "ans": "20"
    }
],
    levels: {
      1: [
        { q: 'Find the next number: 4, 11, 18, 25, ?', choices: ['30', '32', '33', '35'], ans: 1, explain: 'Each step adds 7: 25 + 7 = 32.' },
        { q: 'Find the missing number: 3, 6, 12, 24, ?, 96', choices: ['36', '42', '48', '54'], ans: 2, explain: 'Each term doubles (×2): 24 × 2 = 48.' },
        { q: 'Find the next number: 100, 91, 82, 73, ?', choices: ['62', '64', '65', '66'], ans: 1, explain: 'Each step subtracts 9: 73 − 9 = 64.' },
        { q: 'Find the next number: 1, 4, 9, 16, 25, ?', choices: ['32', '34', '36', '49'], ans: 2, explain: 'Squares 1²..5², next is 6² = 36.' },
        { q: 'Find the next number: 5, 10, 20, 35, 55, ?', choices: ['75', '80', '85', '90'], ans: 1, explain: 'Gaps are +5, +10, +15, +20, so next is +25 → 55 + 25 = 80.' }
      ],
      2: [
        { q: 'Find the next number: 2, 6, 12, 20, 30, ?', choices: ['38', '40', '42', '44'], ans: 2, explain: 'Gaps +4, +6, +8, +10, next +12 → 42.' },
        { q: 'Find the next number: 3, 9, 5, 11, 7, 13, ?', choices: ['8', '9', '11', '15'], ans: 1, explain: 'Alternating odd positions (3, 5, 7, 9) each add 2.' },
        { q: 'Find the next number: 4, 9, 19, 39, 79, ?', choices: ['149', '158', '159', '169'], ans: 2, explain: 'Rule is ×2 + 1: 79 × 2 + 1 = 159.' },
        { q: 'Find the wrong number: 5, 11, 23, 47, 96, 191', choices: ['11', '23', '96', '191'], ans: 2, explain: 'Pattern is ×2 + 1: 47×2 + 1 = 95, not 96.' },
        { q: 'Find the next number: 0, 7, 26, 63, 124, ?', choices: ['195', '215', '216', '225'], ans: 1, explain: 'n³ − 1: 1³−1, 2³−1, 3³−1, 4³−1, 5³−1 → 6³ − 1 = 215.' }
      ],
      3: [
        { q: 'Find the next number: 12, 6, 6, 9, 18, ?', choices: ['36', '40', '45', '54'], ans: 2, explain: 'Multipliers are ×0.5, ×1, ×1.5, ×2, next ×2.5 → 18 × 2.5 = 45.' },
        { q: 'Find the wrong number: 8, 12, 24, 60, 180, 620', choices: ['12', '24', '180', '620'], ans: 3, explain: 'Multipliers ×1.5, ×2, ×2.5, ×3, next ×3.5 → 180 × 3.5 = 630, not 620.' },
        { q: 'Find the missing number: 3, 5, 9, 17, 33, ?, 129', choices: ['63', '65', '67', '69'], ans: 1, explain: 'Gaps double: +2, +4, +8, +16, +32 → 33 + 32 = 65.' },
        { q: 'Find the next number: 2, 12, 36, 80, 150, ?', choices: ['242', '252', '256', '264'], ans: 1, explain: 'n³ + n²: 1+1=2, 8+4=12, 27+9=36, 64+16=80, 125+25=150 → 216 + 36 = 252.' },
        { q: 'Find the next number: 7, 8, 18, 57, ?', choices: ['228', '230', '232', '236'], ans: 2, explain: '×1+1=8, ×2+2=18, ×3+3=57 → 57×4 + 4 = 232.' }
      ]
    }
  },
  {
    id: 'clocks-calendars',
    pillar: 'logic',
    skillId: 'focus',
    title: 'Clocks & Calendars',
    subtitle: "Minute hand moves 6°/min, hour hand moves 0.5°/min",
    readTime: '3 min',
    practiceLink: { world: 11, mechanic: 1, label: 'Play Clock & Time' },
    concept: [
      "Every minute, the minute hand moves 6° while the hour hand creeps 0.5° — so the gap between them changes by 5.5° per minute.",
      "Keep it simple.",
      "For calendar days, divide total days by 7 and use only the remainder (called 'odd days') to count forward from the starting weekday."
    ],
    noteTitle: "24-hour times",
    keyIdea: "On a 12-hour clock, 13:30 and 1:30 have the exact same hand positions.",
    trap: "If your clock angle formula gives more than 180°, subtract it from 360° to get the smaller angle.",
    refTable: {
      headers: ['Span', 'Odd Days'],
      rows: [
        ['Ordinary Year (365d)', '1'],
        ['Leap Year (366d)', '2'],
        ['100 / 200 / 300 / 400 yrs', '5 / 3 / 1 / 0']
      ]
    },
    formulas: [
      { name: 'Clock Angle', expr: 'θ = |30H − 5.5M|', note: 'If θ > 180°, subtract from 360°.' },
      { name: 'Hands Coincide (0°)', expr: 'M = (60 / 11) × H', note: 'Between H and H+1 o’clock.' },
      { name: 'Day Shift', expr: 'Shift = Total Days mod 7', note: '0=same day, 1=+1 day, etc.' }
    ],
    examples: [
    {
        "q": "What is the smaller angle at 4:18?",
        "steps": [
            "The minute hand is at 108°. The hour hand is at 120° + 9°.",
            "Subtract the two positions."
        ],
        "ans": "21°"
    },
    {
        "q": "A parcel leaves on Thursday and arrives 39 days later. Which weekday is that?",
        "steps": [
            "35 days are five full weeks.",
            "Four days after Thursday is Monday."
        ],
        "ans": "Monday"
    }
],
    levels: {
      1: [
        { q: 'Smaller angle between clock hands at 3:00?', choices: ['60°', '75°', '90°', '120°'], ans: 2, explain: '|30×3 − 0| = 90°.' },
        { q: 'Smaller angle between clock hands at 2:20?', choices: ['40°', '50°', '55°', '60°'], ans: 1, explain: '|30×2 − 5.5×20| = |60 − 110| = 50°.' },
        { q: 'Which of these is a leap year?', choices: ['1900', '2000', '2100', '2023'], ans: 1, explain: '2000 divides by 400; 1900 and 2100 do not.' },
        { q: 'Today is Wednesday. What day will it be after 61 days?', choices: ['Saturday', 'Sunday', 'Monday', 'Tuesday'], ans: 2, explain: '61 mod 7 = 5 days after Wednesday → Monday.' },
        { q: 'A train departs at 11:45 AM and arrives at 2:10 PM. Journey duration?', choices: ['2h 15m', '2h 25m', '2h 35m', '3h 25m'], ans: 1, explain: '15m to 12:00 + 2h 10m = 2h 25m.' }
      ],
      2: [
        { q: 'How many times in 12 hours do clock hands point in exact opposite directions (180°)?', choices: ['10', '11', '12', '22'], ans: 1, explain: '11 times in 12 hours (once between 5 and 7 at 6:00).' },
        { q: 'Smaller angle between clock hands at 8:30?', choices: ['60°', '75°', '85°', '90°'], ans: 1, explain: '|30×8 − 5.5×30| = |240 − 165| = 75°.' },
        { q: 'Jan 1, 2023 was Sunday. What day was Jan 1, 2025?', choices: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'], ans: 1, explain: '2023 (+1) + 2024 leap (+2) = +3 days from Sunday → Wednesday.' },
        { q: 'How many odd days are there in the first 100 years (Year 1 to 100 AD)?', choices: ['4', '5', '6', '0'], ans: 1, explain: '100 years have 76 ordinary + 24 leap years = 76 + 48 = 124 odd days ≡ 5 odd days (since 100 is not divisible by 400).' },
        { q: 'How many times are clock hands at right angles (90°) in a full 24-hour day?', choices: ['22', '24', '44', '48'], ans: 2, explain: '22 times in 12 hours × 2 = 44 times in 24 hours.' }
      ],
      3: [
        { q: 'A watch gains 5 minutes every hour and is set right at 8:00 AM. What true time is it when the watch shows 2:30 PM the same day?', choices: ['1:45 PM', '2:00 PM', '2:05 PM', '2:10 PM'], ans: 1, explain: 'Watch runs 65 min per 60 true min. Watch elapsed = 6h 30m = 390 min. True elapsed = 390 × (60/65) = 360 min = 6h → 2:00 PM.' },
        { q: 'At what minutes past 4 o’clock do the clock hands coincide (0°)?', choices: ['20 min', '21 9/11 min', '22 2/11 min', '24 min'], ans: 1, explain: 'M = (60/11) × 4 = 240/11 = 21 9/11 minutes.' },
        { q: 'The calendar for the year 2025 matches which upcoming year completely?', choices: ['2030', '2031', '2036', '2037'], ans: 1, explain: 'Sum odd days from 2025: 25(+1), 26(+1), 27(+1), 28(+2), 29(+1), 30(+1) = 7 ≡ 0 → 2031!' },
        { q: 'If 15 August 2026 is a Saturday, what day was 15 August 2020?', choices: ['Friday', 'Saturday', 'Sunday', 'Monday'], ans: 1, explain: '2020→2026 (after Feb 29, 2020) has 1 leap (2024) + 5 ordinary = 7 odd days ≡ 0 → Saturday.' },
        { q: 'Through how many degrees does the hour hand turn in 36 minutes?', choices: ['15°', '18°', '20°', '24°'], ans: 1, explain: 'Hour hand moves 0.5°/min: 36 × 0.5° = 18°.' }
      ]
    }
  },
  {
    id: 'coding-directions',
    pillar: 'logic',
    skillId: 'logic',
    title: 'Coding, Directions & Blood Relations',
    subtitle: "Draw small arrows for turns & track N/S/E/W",
    readTime: '3 min',
    concept: [
      "Sketch each step as a short arrow on paper.",
      "Start at (0, 0) and track East/West and North/South separately so you can use Pythagoras' theorem at the end for straight-line distance.",
      "For letter codes, check the + or − alphabet shift on every letter of the sample word — not just the first one."
    ],
    noteTitle: "Left vs. Right turns",
    keyIdea: "Turning left or right changes which way you face, but you only move when the next distance is given.",
    trap: "If you are facing South, turning LEFT sends you East — always picture which way you are currently facing.",
    refTable: {
      headers: ['Anchor', 'E', 'J', 'O', 'T', 'Y'],
      rows: [
        ['Position', '5', '10', '15', '20', '25'],
        ['Opposite (27−p)', 'V (22)', 'Q (17)', 'L (12)', 'G (7)', 'B (2)']
      ]
    },
    formulas: [
      { name: 'Opposite Letter Pair', expr: 'Forward Pos + Reverse Pos = 27', note: 'M (13) ↔ N (14); C (3) ↔ X (24).' },
      { name: 'Shortest Distance', expr: '√((East − West)² + (North − South)²)', note: 'Classic triples: 3-4-5, 5-12-13, 8-15-17.' }
    ],
    examples: [
    {
        "q": "Face west, turn left and walk 6 m, then east 8 m. How far from the start?",
        "steps": [
            "Left from west points south. The legs are perpendicular.",
            "The square root of 36 + 64 is 10."
        ],
        "ans": "10 m"
    },
    {
        "q": "A label shifts each letter back one place, wrapping A to Z. Encode CAB.",
        "steps": [
            "C becomes B and A wraps to Z.",
            "B becomes A. Keep the original order."
        ],
        "ans": "BZA"
    }
],
    levels: {
      1: [
        { q: 'If MIND is coded as NJOE, how is PLAY coded?', choices: ['QLBZ', 'QMBZ', 'PMBZ', 'QMAZ'], ans: 1, explain: '+1 shift on each letter: P→Q, L→M, A→B, Y→Z.' },
        { q: 'Using EJOTY (E=5, J=10, O=15, T=20, Y=25), what is the position of R?', choices: ['17', '18', '19', '21'], ans: 1, explain: 'T=20, S=19, R=18.' },
        { q: 'Ravi walks 6 m East, then 8 m North. Distance from start?', choices: ['10 m', '12 m', '14 m', '15 m'], ans: 0, explain: '√(6² + 8²) = 10 m.' },
        { q: 'You face West, turn 90° clockwise, then turn 180°. Direction now?', choices: ['North', 'East', 'South', 'West'], ans: 2, explain: 'West + 90° CW = North; +180° = South.' },
        { q: 'Pointing to a man, Neha says, "He is the only son of my mother’s father." How is he related to Neha?', choices: ['Brother', 'Father', 'Maternal Uncle', 'Cousin'], ans: 2, explain: 'Mother’s father’s only son = Maternal Uncle.' }
      ],
      2: [
        { q: 'If CAT is coded as 24 (3+1+20) and DOG as 26, what is BIRD?', choices: ['33', '35', '37', '39'], ans: 0, explain: 'B(2) + I(9) + R(18) + D(4) = 33.' },
        { q: 'Walk 10 m North, turn right walk 12 m, turn right walk 5 m. Shortest distance from start?', choices: ['11 m', '13 m', '15 m', '17 m'], ans: 1, explain: 'Net 5 m North, 12 m East → √(5² + 12²) = 13 m.' },
        { q: 'At sunrise, Ravi and Amit face each other. Ravi’s shadow falls to his own left. Which direction is Amit facing?', choices: ['North', 'South', 'East', 'West'], ans: 1, explain: 'Shadow is West = Ravi’s left ⇒ Ravi faces North ⇒ Amit faces South.' },
        { q: 'A and B are siblings. C and D are their married parents. C is their mother. How is C related to D?', choices: ['Sister', 'Mother', 'Wife', 'Daughter'], ans: 2, explain: 'C and D are married, so C is D’s wife.' },
        { q: 'If "sky" is called "sea", "sea" is "water", "water" is "air", where do fish live?', choices: ['sky', 'sea', 'water', 'air'], ans: 3, explain: 'Fish live in water, and "water" is called "air".' }
      ],
      3: [
        { q: 'In a code, TIGER is written as QDFHS (reverse then −1 each). How is FISH written?', choices: ['GRHE', 'ERHG', 'GHRF', 'GREH'], ans: 0, explain: 'Reverse FISH → HSIF. Subtract 1 from each: H→G, S→R, I→H, F→E → GRHE.' },
        { q: 'A + B means A is B’s mother; A − B means A is B’s brother; A × B means A is B’s father. In P × Q + R − S, how is P related to R?', choices: ['Father', 'Uncle', 'Maternal Grandfather', 'Brother'], ans: 2, explain: 'P is father of Q, and Q is mother of R ⇒ P is R’s maternal grandfather.' },
        { q: 'A clock is placed so that at 12 noon its minute hand points North-East. Where does the hour hand point at 1:30 PM?', choices: ['North', 'East', 'South-East', 'South'], ans: 1, explain: 'Dial is rotated +45° CW (12 = NE). At 1:30, hour hand is normally 45° CW from 12 (NE) + 45° = East!' },
        { q: 'A code doubles the sum of the letter positions (A = 1 through Z = 26). BAD is 14. What is CAT?', choices: ['24', '42', '48', '52'], ans: 2, explain: 'Sum of positions × 2: (3 + 1 + 20) × 2 = 24 × 2 = 48.' },
        { q: 'P walks 8 m South, turns left walks 15 m, turns left walks 8 m. How far and in which direction is P from start?', choices: ['15 m East', '15 m West', '23 m East', '17 m North-East'], ans: 0, explain: 'South 8 and North 8 cancel; left from South faces East → 15 m East.' }
      ]
    }
  },
  {
    id: 'deduction',
    pillar: 'logic',
    skillId: 'logic',
    title: 'Syllogisms, Deduction & Ordering',
    subtitle: "Draw circles to test what MUST be true",
    readTime: '3 min',
    practiceLink: { world: 3, mechanic: 5, label: 'Play Ordering Challenge' },
    concept: [
      "Draw simple overlapping circles (Venn diagrams) for each rule.",
      "Don't assume extra overlaps.",
      "If 'All cats are pets' and 'Some pets are brown', the brown circle can sit inside pets without touching cats — so 'Some cats are brown' is possible, NOT guaranteed."
    ],
    noteTitle: "What 'Some' means",
    keyIdea: "In logic, 'Some' means 'at least one' — it never guarantees 'some are not'.",
    trap: "If 'All A are B', it does NOT mean 'All B are A' — some B can still sit outside A.",
    formulas: [
      { name: 'Row Rank Total', expr: 'Total = Left Rank + Right Rank − 1', note: 'Overlap between two ranks: (L + R) − Total − 2.' },
      { name: 'Either/Or Syllogism Pair', expr: '"Some A are B" + "No A are B"', note: 'Complementary pair when neither follows individually.' }
    ],
    examples: [
    {
        "q": "Every fern in a tray is labelled. One plant is unlabelled. Can it be a fern in that tray?",
        "steps": [
            "A fern in this tray must carry a label.",
            "An unlabelled fern would contradict the rule."
        ],
        "ans": "No"
    },
    {
        "q": "Some bakers cycle. Every cyclist owns a helmet. Must some baker own a helmet?",
        "steps": [
            "Pick one of the bakers known to cycle.",
            "The helmet rule applies to that person."
        ],
        "ans": "Yes"
    }
],
    levels: {
      1: [
        { q: 'Maya is taller than Raj, and Raj is taller than Sam. Shortest?', choices: ['Maya', 'Raj', 'Sam', 'Cannot tell'], ans: 2, explain: 'Maya > Raj > Sam.' },
        { q: 'Four books P, Q, R, S are stacked. Q is on P. S is at bottom. R is between S and P. Top book?', choices: ['P', 'Q', 'R', 'S'], ans: 1, explain: 'Bottom to top: S, R, P, Q.' },
        { q: 'Anu is 9th from left and 14th from right in a queue. Total people?', choices: ['21', '22', '23', '24'], ans: 1, explain: '9 + 14 − 1 = 22.' },
        { q: 'All pens are blue. Some blue items are plastic. Does "All pens are plastic" follow?', choices: ['Yes, always', 'No, not necessarily', 'Only if no pencils exist', 'Cannot tell'], ans: 1, explain: 'Plastic overlap inside blue need not include pens.' },
        { q: 'If "only members can enter" and Sara enters, what must be true?', choices: ['Sara is a member', 'All members entered', 'Sara owns it', 'Nobody else is inside'], ans: 0, explain: 'Entering requires membership.' }
      ],
      2: [
        { q: 'In a row of 40 students, Riya is 14th from the left. Her rank from the right?', choices: ['26th', '27th', '28th', '29th'], ans: 1, explain: '40 − 14 + 1 = 27th.' },
        { q: 'Statements: All apples are fruits. No fruit is bitter. Which conclusion follows?', choices: ['Some apples are bitter', 'No apple is bitter', 'All fruits are apples', 'Some bitter things are fruits'], ans: 1, explain: 'Apples sit completely inside Fruits, which is completely separate from Bitter → No apple is bitter.' },
        { q: 'Five runners finish a race. Anu finishes right ahead of Ben. Dev is last. Diya beats Anu, and Eli beats Diya. Winner?', choices: ['Anu', 'Diya', 'Eli', 'Ben'], ans: 2, explain: '1st to 5th: Eli, Diya, Anu, Ben, Dev.' },
        { q: 'Statements: Some doctors are teachers. All teachers are artists. Conclusion I: Some doctors are artists. II: All artists are teachers.', choices: ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], ans: 0, explain: 'Overlap of Doctors with Teachers lies inside Artists (I holds); All Artists being Teachers is unforced.' },
        { q: 'In a class, Raj ranks 7th from top and 28th from bottom. How many students in total?', choices: ['33', '34', '35', '36'], ans: 1, explain: '7 + 28 − 1 = 34.' }
      ],
      3: [
        { q: 'In a row facing North, A is 12th from left and B is 15th from right. After swapping seats, A becomes 20th from left. Total people?', choices: ['33', '34', '35', '36'], ans: 1, explain: 'A’s new seat is B’s old seat (20th from left and 15th from right) → 20 + 15 − 1 = 34.' },
        { q: 'Statements: No cat is a dog. Some dogs are pets. Conclusion I: Some pets are not cats. II: All pets are cats.', choices: ['Only I follows', 'Only II follows', 'Either I or II', 'Neither follows'], ans: 0, explain: 'The dogs that are pets cannot be cats, so at least those pets are not cats (I follows).' },
        { q: 'Five boxes (1=bottom to 5=top): White is at bottom (1), Yellow is at top (5), Blue is immediately above Red, and Green is above Blue. Which box is in the middle (spot 3)?', choices: ['Red', 'Blue', 'Green', 'White'], ans: 1, explain: 'From bottom to top: 1-White, 2-Red, 3-Blue, 4-Green, 5-Yellow → Blue is at spot 3.' },
        { q: 'If "Some trains are buses" and "Some buses are cars", does "Some trains are cars" follow?', choices: ['Yes, definitely', 'No, not necessarily', 'Yes, if no buses are vans', 'Only when cars > trains'], ans: 1, explain: 'Train–Bus overlap and Bus–Car overlap need not touch each other.' },
        { q: 'Six people sit in a row facing North: A and B sit at the two ends. C sits immediately right of A. D sits immediately left of B. E sits between C and F. Who sits 4th from the left?', choices: ['C', 'E', 'F', 'D'], ans: 2, explain: 'A(1), C(2), E(3), F(4), D(5), B(6) → F is 4th from left.' }
      ]
    }
  },
  {
    id: 'data-sufficiency',
    pillar: 'logic',
    skillId: 'logic',
    title: 'Data Sufficiency',
    subtitle: "Do you have enough info to get ONE clear answer?",
    readTime: '3 min',
    concept: [
      "You don't need to finish the full calculation — just check if the clues force ONE unique answer.",
      "Test Statement I alone first.",
      "Try plugging in two different valid numbers: if they give two different answers, Statement I alone is not enough, so clear your head and test Statement II alone."
    ],
    noteTitle: "Yes-or-No questions",
    keyIdea: "A guaranteed 'No' is just as sufficient as a guaranteed 'Yes' — it only fails if the answer could be either Yes or No.",
    trap: "Never carry clues from Statement I over into Statement II when testing Statement II by itself.",
    formulas: [
      { name: 'Yes / No Question Rule', expr: 'Always YES = Sufficient  |  Always NO = Sufficient', note: 'Sometimes Yes and sometimes No = NOT sufficient.' },
      { name: 'Value Question Rule', expr: 'Exactly ONE value = Sufficient', note: 'Multiple possible values (like ±5) = NOT sufficient.' }
    ],
    examples: [
    {
        "q": "Find the price of a notebook. I: Three cost ₹81. II: Two pens cost ₹30.",
        "steps": [
            "Statement I fixes the unit price at ₹27.",
            "II gives no relation between pens and notebooks."
        ],
        "ans": "I alone"
    },
    {
        "q": "Is integer k odd? I: k is divisible by 3. II: k + 1 is even.",
        "steps": [
            "Both 3 and 6 satisfy I, with different parity.",
            "Subtracting one from an even integer always gives an odd integer."
        ],
        "ans": "II alone"
    }
],
    levels: {
      1: [
        { q: 'What is x? I: x + 5 = 12. II: x > 0.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither alone nor together is sufficient'], ans: 0, explain: 'I alone gives x = 7 uniquely; II gives infinite values.' },
        { q: 'Is integer n even? I: n + 1 is odd. II: n > 10.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Either statement alone is sufficient'], ans: 0, explain: 'I alone forces n to be even; II includes both even and odd integers.' },
        { q: 'What is the area of rectangle ABCD? I: Length is 12 cm. II: Breadth is 5 cm.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'Area = L × B requires both dimensions (12 × 5 = 60 cm²).' },
        { q: 'How old is Priya today? I: Priya is 4 years older than Neha. II: Neha is 18 years old.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'Neither gives Priya alone, but together Priya = 18 + 4 = 22.' },
        { q: 'What is x? I: x = 12. II: 2x = 24.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both together are needed', 'Either statement alone is sufficient'], ans: 3, explain: 'I gives x = 12 and II also gives x = 12 independently.' }
      ],
      2: [
        { q: 'What is the value of x? I: x² = 25. II: x > 0.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'I leaves +5 or −5; adding II (x > 0) locks x = 5.' },
        { q: 'Who is the tallest among P, Q, and R? I: P is taller than Q. II: R is shorter than Q.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'Together P > Q > R uniquely identifies P as tallest.' },
        { q: 'What is the selling price of a watch? I: Cost price is ₹800. II: Profit is 25% of cost price.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'Together SP = 800 × 1.25 = ₹1,000.' },
        { q: 'Is x positive? I: x³ > 0. II: x² > 0.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Either statement alone is sufficient'], ans: 0, explain: 'x³ > 0 guarantees x > 0; x² > 0 holds for negative x too.' },
        { q: 'What is the 2-digit number? I: Sum of digits is 9. II: Reversing its digits increases the number by 27.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'I gives a+b=9; II gives 9(b−a)=27 ⇒ b−a=3. Together: 36.' }
      ],
      3: [
        { q: 'What is the area of a circle? I: Its circumference is 14π cm. II: It is inscribed inside a square of side 14 cm.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both together are needed', 'Either statement alone is sufficient'], ans: 3, explain: 'I gives r = 7; II gives diameter = 14 ⇒ r = 7. Either alone gives area.' },
        { q: 'Is integer k divisible by 6? I: k is divisible by 2. II: k is divisible by 3.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'Since 2 and 3 are coprime, divisibility by both ensures divisibility by 6.' },
        { q: 'How many days will A and B together take to finish a job? I: A alone takes 12 days. II: B works half as fast as A.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'Together A = 12d and B = 24d ⇒ combined 8 days.' },
        { q: 'Is xy > 0? I: x + y > 0. II: x − y > 0.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Even both together are not sufficient'], ans: 3, explain: 'Both hold for (x=5, y=1) giving xy>0 AND for (x=5, y=−1) giving xy<0.' },
        { q: 'On what date of March was Meera born? I: After March 12 and before March 16. II: An even date after March 13.', choices: ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both statements together are needed', 'Neither is sufficient'], ans: 2, explain: 'I limits to 13, 14, 15; II picks the only even date > 13 → March 14.' }
      ]
    }
  },
  {
    id: 'word-relations',
    pillar: 'verbal',
    skillId: 'words',
    title: 'Synonyms, Antonyms & Analogies',
    subtitle: "Connect the first pair with a simple sentence",
    readTime: '2 min',
    practiceLink: { world: 10, mechanic: 3, label: 'Play Synonym Pairs' },
    concept: [
      "For analogies like 'Kiln : Pottery', make a quick sentence: 'A kiln bakes pottery.'",
      "Keep the exact order.",
      "Plug each answer choice into that same sentence and pick the one that fits both the meaning and the direction."
    ],
    noteTitle: "Watch the degree",
    keyIdea: "Synonyms and antonyms should match in strength too — e.g., 'furious' pairs better with 'ecstatic' than with 'mildly pleased'.",
    trap: "A word from the same topic (like 'clay' for 'kiln') can still be wrong if it breaks the exact relationship.",
    refTable: {
      headers: ['Root / Prefix', 'Meaning', 'Examples'],
      rows: [
        ['bene / mal', 'good / bad', 'benevolent, malicious'],
        ['omni / pan', 'all', 'omniscient, panacea'],
        ['chron / graph', 'time / write', 'chronic, biography'],
        ['loqu / voc', 'speak / call', 'eloquent, vocal']
      ]
    },
    formulas: [
      { name: 'Analogy Bridge', expr: 'A [exact link] B  ⇒  C [exact link] ?', note: 'Degree matters too: "Warm : Hot :: Cool : Frigid".' }
    ],
    examples: [
    {
        "q": "Complete composer : score :: architect : ___ .",
        "steps": [
            "A composer draws up a musical score.",
            "The comparable plan produced by an architect is a blueprint."
        ],
        "ans": "blueprint"
    },
    {
        "q": "Which word breaks the group: stitch, seam, hem, compass?",
        "steps": [
            "The first three belong to sewing.",
            "A compass is a measuring or navigation tool."
        ],
        "ans": "compass"
    }
],
    levels: {
      1: [
        { q: 'Closest in meaning to "Concise"?', choices: ['Long', 'Brief', 'Loud', 'Careless'], ans: 1, explain: '"Concise" means brief and clear.' },
        { q: 'Opposite of "Transparent"?', choices: ['Clear', 'Fragile', 'Opaque', 'Bright'], ans: 2, explain: '"Opaque" blocks light completely.' },
        { q: 'Doctor : Hospital :: Teacher : ?', choices: ['Library', 'School', 'Desk', 'Book'], ans: 1, explain: 'Primary workplace relation.' },
        { q: 'Odd one out: Apple, Mango, Carrot, Banana.', choices: ['Apple', 'Mango', 'Carrot', 'Banana'], ans: 2, explain: 'Carrot is a vegetable; the others are fruits.' },
        { q: 'Closest in meaning to "Reluctant"?', choices: ['Eager', 'Unwilling', 'Certain', 'Rapid'], ans: 1, explain: '"Reluctant" means unwilling or hesitant.' }
      ],
      2: [
        { q: 'Closest in meaning to "Pragmatic"?', choices: ['Idealistic', 'Practical', 'Reckless', 'Stubborn'], ans: 1, explain: '"Pragmatic" means dealing with things practically and realistically.' },
        { q: 'Opposite of "Ephemeral"?', choices: ['Brief', 'Permanent', 'Fragile', 'Hidden'], ans: 1, explain: '"Ephemeral" means short-lived; its opposite is "permanent".' },
        { q: 'Thermometer : Temperature :: Odometer : ?', choices: ['Speed', 'Distance', 'Weight', 'Pressure'], ans: 1, explain: 'An odometer measures distance travelled.' },
        { q: 'Choose the odd pair out.', choices: ['Knife : Cut', 'Pen : Write', 'Book : Read', 'Broom : Sweep'], ans: 2, explain: 'Knife, pen, and broom are tools paired with the action they perform; a book is the object being read.' },
        { q: 'Closest in meaning to "Alleviate"?', choices: ['Worsen', 'Lessen', 'Delay', 'Reject'], ans: 1, explain: '"Alleviate" means to ease or lessen pain/difficulty.' }
      ],
      3: [
        { q: 'Closest in meaning to "Ubiquitous"?', choices: ['Rare', 'Present everywhere', 'Secretive', 'Outdated'], ans: 1, explain: '"Ubiquitous" means found everywhere at once.' },
        { q: 'Opposite of "Ambiguous"?', choices: ['Vague', 'Explicit', 'Complex', 'Doubtful'], ans: 1, explain: '"Ambiguous" has unclear double meaning; "explicit" is clear and direct.' },
        { q: 'Drought : Famine :: Recession : ?', choices: ['Prosperity', 'Unemployment', 'Inflation', 'Currency'], ans: 1, explain: 'Cause-to-consequence bridge: Drought leads to Famine; Recession leads to Unemployment.' },
        { q: 'Which word has the root meaning "talkative"?', choices: ['Taciturn', 'Loquacious', 'Reticent', 'Reserved'], ans: 1, explain: 'Root "loqu" = speak; "loquacious" means talkative (the other three mean quiet).' },
        { q: 'Closest in meaning to "Candid"?', choices: ['Deceptive', 'Frank', 'Timid', 'Formal'], ans: 1, explain: '"Candid" means truthful and straightforward — frank.' }
      ]
    }
  },
  {
    id: 'grammar-spot',
    pillar: 'verbal',
    skillId: 'words',
    title: 'Grammar & Sentence Correction',
    subtitle: "Strip away extra middle words to match subject & verb",
    readTime: '2 min',
    concept: [
      "Mentally cross out extra phrases between the subject and the verb.",
      "Read what is left.",
      "In 'The box of spare keys rattles', hiding 'of spare keys' leaves 'The box rattles' — making it obvious that singular 'box' needs 'rattles'."
    ],
    noteTitle: "Two clauses in one sentence",
    keyIdea: "Split long sentences into parts and check each part's own subject, verb, and time tense separately.",
    trap: "Words between commas (like ', along with her friends,') do not change whether the main subject is singular or plural.",
    formulas: [
      { name: 'Connector Verb Rule', expr: 'A + as well as / with + B  ⇒  Verb matches A', note: 'Whereas "Either A or B" matches B.' },
      { name: 'Fixed Pairs', expr: 'No sooner... than  |  Hardly... when  |  Prefer... to', note: 'Also "senior / junior / superior + to" (never "than").' }
    ],
    examples: [
    {
        "q": "Choose was or were: The envelope of photographs ___ damp.",
        "steps": [
            "Set aside “of photographs.”",
            "Envelope is singular, so use the singular past form."
        ],
        "ans": "was"
    },
    {
        "q": "Repair this comparison: My route is shorter than Ravi.",
        "steps": [
            "The sentence compares a route with a person.",
            "Use the possessive to stand for Ravi’s route."
        ],
        "ans": "My route is shorter than Ravi’s."
    }
],
    levels: {
      1: [
        { q: 'Choose the correct sentence.', choices: ['Neither of the answers are right.', 'Neither of the answers is right.', 'Neither of the answer is right.', 'Neither answers are right.'], ans: 1, explain: '"Neither of + plural noun" takes a singular verb ("is").' },
        { q: 'Fill in the blank: "She has been studying here ___ 2022."', choices: ['for', 'from', 'since', 'by'], ans: 2, explain: 'Use "since" with a point in time.' },
        { q: 'Choose the correct verb: "Each of the students ___ a notebook."', choices: ['have', 'has', 'are having', 'were having'], ans: 1, explain: '"Each" is singular → "has".' },
        { q: 'Fill in the blank: "Divide the prize money ___ the four winners."', choices: ['between', 'among', 'beside', 'into'], ans: 1, explain: '"Among" for three or more.' },
        { q: 'Pick the correct phrasing.', choices: ['He prefers tea than coffee.', 'He prefers tea over than coffee.', 'He prefers tea to coffee.', 'He is preferring tea than coffee.'], ans: 2, explain: '"Prefer" pairs with "to".' }
      ],
      2: [
        { q: 'Fill in the blank: "The manager, along with the interns, ___ attending the meeting."', choices: ['are', 'is', 'were', 'have'], ans: 1, explain: 'Verb agrees with first subject "The manager" (singular) → "is".' },
        { q: 'Choose the correct sentence.', choices: ['No sooner had he arrived when it rained.', 'No sooner had he arrived than it rained.', 'No sooner he arrived than it rained.', 'No sooner did he arrived than it rained.'], ans: 1, explain: '"No sooner" pairs with "than" and requires inversion ("had he arrived").' },
        { q: 'Fill in the blank: "Neither the coach nor the players ___ satisfied with the score."', choices: ['was', 'is', 'were', 'has been'], ans: 2, explain: 'With "Neither A nor B", the verb agrees with the nearer subject ("players" → plural "were").' },
        { q: 'Pick the error-free sentence.', choices: ['He is senior than me by two years.', 'He is more senior to me by two years.', 'He is senior to me by two years.', 'He is senior from me by two years.'], ans: 2, explain: '"Senior/junior/superior" take "to" (and never "more").' },
        { q: 'Fill in the blank: "If I ___ a bird, I would fly across the mountains."', choices: ['am', 'was', 'were', 'will be'], ans: 2, explain: 'Unreal/hypothetical condition uses subjunctive "were".' }
      ],
      3: [
        { q: 'Pick the sentence with NO dangling modifier.', choices: ['Walking down the street, the trees looked tall.', 'Having finished the test, the bell rang.', 'Walking down the street, she noticed the tall trees.', 'Being a rainy day, I stayed indoors.'], ans: 2, explain: 'The opening participial phrase must modify the subject immediately after the comma ("she" was walking, not "the trees").' },
        { q: 'Pick the correct sentence.', choices: ['One of my friend live in Pune.', 'One of my friends lives in Pune.', 'One of my friends live in Pune.', 'One of my friend lives in Pune.'], ans: 1, explain: '"One of [plural noun]" + [singular verb] → "friends lives".' },
        { q: 'Fill in the blank: "Hardly had we stepped out ___ the storm began."', choices: ['than', 'when', 'then', 'while'], ans: 1, explain: '"Hardly / Scarcely" pairs with "when".' },
        { q: 'Choose the grammatically parallel sentence.', choices: ['She likes reading, swimming, and to jog.', 'She likes to read, swimming, and jogging.', 'She likes reading, swimming, and jogging.', 'She likes read, swim, and jogging.'], ans: 2, explain: 'Parallel gerund list: reading, swimming, and jogging.' },
        { q: 'Fill in the blank: "The number of applicants ___ doubled this year."', choices: ['have', 'has', 'are', 'were'], ans: 1, explain: '"The number of..." takes a singular verb ("has"); "A number of..." takes plural.' }
      ]
    }
  },
  {
    id: 'para-jumbles',
    pillar: 'verbal',
    skillId: 'words',
    title: 'Para-Jumbles & Sentence Ordering',
    subtitle: "Spot pronouns like 'it', 'they', and 'however' to link lines",
    readTime: '3 min',
    concept: [
      "A sentence starting with 'It', 'They', 'This', or 'However' cannot come first — it is pointing back to something already introduced.",
      "Link those pairs first.",
      "Once you lock two or three sentences into a natural pair, read the full order from start to finish to verify it flows smoothly."
    ],
    noteTitle: "Checking the ending",
    keyIdea: "The last sentence usually wraps up the main point or gives the final result of the action.",
    trap: "Do not guess just from the first sentence — check every link between neighbouring lines.",
    formulas: [
      { name: 'Mandatory Pair Check', expr: 'Full Name → Acronym  |  Noun → Pronoun', note: 'Example: "Solar panels..." must precede "These panels..."' },
      { name: 'Contrast Pivot', expr: '[Claim] → However / Yet → [Counterpoint]', note: 'Transition words bind directly to the sentence before them.' }
    ],
    examples: [
    {
        "q": "Order these lines: A. Inside lay a brass key. B. Mira opened the envelope. C. She tried the key in the side door.",
        "steps": [
            "B introduces and opens the envelope. A tells us what is inside.",
            "C uses the key after A introduces it."
        ],
        "ans": "B, A, C"
    },
    {
        "q": "Order the note: A. Until it dries, use the rear steps. B. We painted the front step at noon. C. The rear steps are through the courtyard.",
        "steps": [
            "B explains what needs to dry.",
            "A directs the reader to the rear steps, which C locates."
        ],
        "ans": "B, A, C"
    }
],
    levels: {
    "1": [
        {
            "q": "Put these lines in order. P) Through that hole I could see the table. Q) I unrolled the map. R) I slid a white card underneath to make it clearer. S) A pinhole marked the old well.",
            "choices": [
                "S-Q-P-R",
                "Q-P-S-R",
                "Q-S-P-R",
                "Q-S-R-P"
            ],
            "ans": 2,
            "explain": "Q unrolls the map; S places the pinhole, P links via 'Through that hole', and R slides the card under it."
        },
        {
            "q": "Put these lines in order. P) A spoon handle stuck out over the shelf. Q) The door clicked shut. R) I turned the spoon sideways. S) The cupboard door would not close.",
            "choices": [
                "P-S-R-Q",
                "S-R-P-Q",
                "S-P-Q-R",
                "S-P-R-Q"
            ],
            "ans": 3,
            "explain": "S states the problem, P gives the cause (spoon handle), R fixes it, and Q gives the outcome."
        },
        {
            "q": "Put these lines in order. P) That handwritten ticket got me through the gate. Q) I took the slip to the guard. R) The ticket machine spat out a blank slip. S) She wrote my stop on its back.",
            "choices": [
                "R-Q-S-P",
                "Q-R-S-P",
                "R-S-Q-P",
                "R-Q-P-S"
            ],
            "ans": 0,
            "explain": "R introduces 'a blank slip'; Q takes 'the slip' to the guard, S introduces 'She', and P refers to 'That handwritten ticket'."
        },
        {
            "q": "Put these lines in order. P) The dial stopped at four kilos. Q) I noted the reading. R) A cat sat on the scale. S) By the time I looked up the cat was gone.",
            "choices": [
                "P-R-Q-S",
                "R-P-Q-S",
                "R-Q-P-S",
                "R-P-S-Q"
            ],
            "ans": 1,
            "explain": "R puts the cat on the scale, P gives the weight, Q records 'the reading', and S happens after looking up."
        },
        {
            "q": "Put these lines in order. P) I dipped just that corner again. Q) This time the whole cloth matched. R) When we lifted it, one corner was still white. S) We dipped the cloth in dye.",
            "choices": [
                "R-S-P-Q",
                "S-P-R-Q",
                "S-R-P-Q",
                "S-R-Q-P"
            ],
            "ans": 2,
            "explain": "S dips the cloth; R lifts 'it' and spots 'one corner', P treats 'that corner', and Q confirms 'This time' it matched."
        }
    ],
    "2": [
        {
            "q": "Put these lines in order. P) Under that leg I tucked a folded receipt. Q) One stool rocked on the tiles. R) The stool stood level for the rest of lunch. S) I pressed each leg in turn to find the short one.",
            "choices": [
                "S-Q-P-R",
                "Q-P-S-R",
                "Q-S-R-P",
                "Q-S-P-R"
            ],
            "ans": 3,
            "explain": "Q introduces the rocking stool, S locates 'the short one', P wedges 'that leg', and R gives the result."
        },
        {
            "q": "Put these lines in order. P) Its clapper lay on the mat. Q) At the next customer's entrance the bell rang again. R) I threaded the clapper back onto its wire. S) The bell over the shop door fell silent.",
            "choices": [
                "S-P-R-Q",
                "P-S-R-Q",
                "S-R-P-Q",
                "S-P-Q-R"
            ],
            "ans": 0,
            "explain": "S names 'The bell', P links via 'Its clapper', R repairs it, and Q finishes when it rings again."
        },
        {
            "q": "Put these lines in order. P) The miller signed for the letter at the gate. Q) The postman recognised the drawn windmill on the envelope. R) A letter arrived with no house number. S) That drawing led him to the miller's cottage.",
            "choices": [
                "Q-R-S-P",
                "R-Q-S-P",
                "R-S-Q-P",
                "R-Q-P-S"
            ],
            "ans": 1,
            "explain": "R introduces 'A letter'; Q spots 'the drawn windmill', S tracks 'That drawing' to the miller, and P delivers it."
        },
        {
            "q": "Put these lines in order. P) Jaya climbed a stool to free the fabric. Q) From the stool she noticed a second nail. R) The curtain caught on a nail. S) She covered both nailheads before lowering the curtain.",
            "choices": [
                "P-R-Q-S",
                "R-Q-P-S",
                "R-P-Q-S",
                "R-P-S-Q"
            ],
            "ans": 2,
            "explain": "R starts with the snagged curtain; P climbs 'a stool', Q adds 'From the stool' and 'a second nail', and S covers 'both nailheads'."
        },
        {
            "q": "Put these lines in order. P) In the empty space he chalked a ten. Q) Passengers who saw the new time sat down again. R) A porter rubbed out the nine. S) The board listed a train at nine.",
            "choices": [
                "R-S-P-Q",
                "S-P-R-Q",
                "S-R-Q-P",
                "S-R-P-Q"
            ],
            "ans": 3,
            "explain": "S puts 'nine' on the board, R rubs out 'the nine', P fills 'the empty space' with ten, and Q shows passengers reacting to 'the new time'."
        }
    ],
    "3": [
        {
            "q": "Put these lines in order. P) The chart bore a circle around Friday evening. Q) A crate came back from the island. R) Beside that circle someone had pencilled our boat's name. S) Under its lid we found a tide chart.",
            "choices": [
                "Q-S-P-R",
                "S-Q-P-R",
                "Q-P-S-R",
                "Q-S-R-P"
            ],
            "ans": 0,
            "explain": "Q introduces 'A crate'; S looks 'Under its lid' to find 'a tide chart', P examines 'The chart' for 'a circle', and R notes what sits 'Beside that circle'."
        },
        {
            "q": "Put these lines in order. P) I marked its position on a proof. Q) We replaced the roller and printed the proof again. R) The mark lined up with a nick in the roller. S) The printer left a pale stripe on each page.",
            "choices": [
                "P-S-R-Q",
                "S-P-R-Q",
                "S-R-P-Q",
                "S-P-Q-R"
            ],
            "ans": 1,
            "explain": "S introduces 'a pale stripe', P marks 'its position', R matches 'The mark' to 'the roller', and Q replaces 'the roller'."
        },
        {
            "q": "Put these lines in order. P) She stitched along that line after the fitting. Q) The tailor pinned the opening closed. R) A seam split during the fitting. S) Following the pins she drew a chalk line.",
            "choices": [
                "Q-R-S-P",
                "R-S-Q-P",
                "R-Q-S-P",
                "R-Q-P-S"
            ],
            "ans": 2,
            "explain": "R starts with the split seam, Q pins 'the opening', S follows 'the pins' to draw 'a chalk line', and P stitches 'along that line'."
        },
        {
            "q": "Put these lines in order. P) Only one stood in the yard. Q) I sent the supplier a photograph of that lone ladder. R) The invoice charged us for two ladders. S) In reply she sent a credit note for the other one.",
            "choices": [
                "P-R-Q-S",
                "R-Q-P-S",
                "R-P-S-Q",
                "R-P-Q-S"
            ],
            "ans": 3,
            "explain": "R bills 'two ladders', P contrasts with 'Only one', Q sends a photo of 'that lone ladder', and S credits 'the other one'."
        },
        {
            "q": "Put these lines in order. P) She pencilled the request onto her programme. Q) At the end she turned to that pencilled line. R) Inside was a request for the last waltz. S) The pianist found a folded note under the lid.",
            "choices": [
                "S-R-P-Q",
                "R-S-P-Q",
                "S-P-R-Q",
                "S-R-Q-P"
            ],
            "ans": 0,
            "explain": "S finds 'a folded note', R reads 'Inside' for 'a request', P copies 'the request', and Q returns to 'that pencilled line'."
        }
    ]
}
  },
  {
    id: 'reading-comp',
    pillar: 'verbal',
    skillId: 'words',
    title: 'Reading Comprehension & Vocab',
    subtitle: "Stick strictly to what the passage actually proves",
    readTime: '3 min',
    concept: [
      "Treat the passage like your only source of truth.",
      "Point to the exact line.",
      "Before picking an answer, check if it adds outside assumptions or stretches a narrow example (like 'one rainy Tuesday') into a broad claim."
    ],
    noteTitle: "Scope matters",
    keyIdea: "If a report only studied one branch or one afternoon, your conclusion cannot speak for every branch or every day.",
    trap: "Extreme words like 'all', 'always', 'only', and 'never' in an option are usually wrong unless the passage uses them too.",
    formulas: [
      { name: 'Tone Elimination', expr: 'Objective / Analytical ≠ Angry / Sarcastic', note: 'Most exam passages are balanced, cautious, or informative.' }
    ],
    examples: [
    {
        "q": "“Please leave returns on the trolley. The desk opens at ten.” Can a reader return a book at nine if the trolley is accessible?",
        "steps": [
            "The note gives a return location separate from the desk.",
            "Only the desk has a stated opening time."
        ],
        "ans": "Yes, on the trolley"
    },
    {
        "q": "“I saw wet coats in the hall, though the pavement outside was dry.” Does the narrator know where it rained?",
        "steps": [
            "The narrator reports seeing coats and pavement.",
            "Neither observation identifies where the coats became wet."
        ],
        "ans": "No"
    }
],
    levels: {
    "1": [
        {
            "passage": "The last ferry takes bicycles on weekdays. On Saturday the cycle rack goes ashore for cleaning.",
            "q": "When can a cyclist use the rack?",
            "choices": [
                "Saturday morning",
                "Tuesday",
                "Saturday evening",
                "Only on Sunday"
            ],
            "ans": 1,
            "explain": "Tuesday falls within the weekday service."
        },
        {
            "passage": "Receipts printed before noon say Room 6. Please cross out the 6 and write 9. The appointment time is correct.",
            "q": "What should the visitor change?",
            "choices": [
                "The room number",
                "The date",
                "The time",
                "The receipt number"
            ],
            "ans": 0,
            "explain": "The correction applies to the room."
        },
        {
            "passage": "Nila left the jam jars upside down on a towel. When she lifted them, one damp ring marked the cloth.",
            "q": "What did Nila see?",
            "choices": [
                "A broken lid",
                "A torn towel",
                "A chipped jar",
                "A wet outline"
            ],
            "ans": 3,
            "explain": "The damp ring is an observation. Its cause is open."
        },
        {
            "passage": "The spare key hangs under the clock. Please put it straight back, even if the next shift is already here.",
            "q": "What does “it” refer to?",
            "choices": [
                "The clock",
                "The shift",
                "The key",
                "The hook"
            ],
            "ans": 2,
            "explain": "The key is the object someone can borrow and return."
        },
        {
            "passage": "Pencil marks are welcome on the proof. Save red ink for the final corrections.",
            "q": "Which tool is requested for the last changes?",
            "choices": [
                "A pencil",
                "Red ink",
                "A rubber stamp",
                "Blue chalk"
            ],
            "ans": 1,
            "explain": "The second sentence reserves red ink for that stage."
        }
    ],
    "2": [
        {
            "passage": "At Friday's rehearsal, Dev sat in row five with the other guests and could hear the flute clearly over the strings. The brass section had been sent upstairs to tune, so the hall felt unusually quiet.\n\nAfter the interval he moved to the balcony to check sightlines. From there he saw the flautist lift her instrument, but the drums—now joined by the returning brass—drowned out the upper woodwinds completely.",
            "q": "Which comparison can Dev make?",
            "choices": [
                "The flute was easier for him to hear in row five",
                "The balcony was empty",
                "The drums were absent in row five",
                "The flute was out of tune"
            ],
            "ans": 0,
            "explain": "He reports hearing the flute from only one of his two seats."
        },
        {
            "passage": "Tuesday's delivery sheet lists six crates. The porter counted five at the door and signed for five. The driver kept a copy.",
            "q": "Which count does the signature confirm?",
            "choices": [
                "Six loaded",
                "Six received",
                "One lost in transit",
                "Five received"
            ],
            "ans": 3,
            "explain": "The porter signed for the quantity counted at the door."
        },
        {
            "passage": "A repair slip reads “Handle stiff when cold. Moves freely after lunch.” The mechanic has underlined “when cold.”",
            "q": "Which test best follows the mechanic's note?",
            "choices": [
                "Replace the handle immediately",
                "Weigh the door after lunch",
                "Try the handle before the room warms up",
                "Count how often the door opens"
            ],
            "ans": 2,
            "explain": "The underlining draws attention to the condition under which the fault occurs."
        },
        {
            "passage": "The gardener tied blue thread to the orchard trees she had already measured for winter pruning, leaving the unmeasured ones unmarked so her apprentice could tell them apart the next morning.\n\nBy dusk she had reached the far fence, where three trunks still had bare branches and no thread. Cold rain forced her to pack up her tape before finishing the row.",
            "q": "What does a thread record?",
            "choices": [
                "A dead branch",
                "A completed measurement",
                "The tree's age",
                "An order to prune"
            ],
            "ans": 1,
            "explain": "The gardener adds thread after measuring."
        },
        {
            "passage": "The box office holds unpaid seats until the first bell. After that, the people waiting by the window may buy them.",
            "q": "What changes at the first bell?",
            "choices": [
                "Unclaimed seats can go on sale",
                "The performance ends",
                "Every ticket becomes free",
                "Paid seats lose their numbers"
            ],
            "ans": 0,
            "explain": "The hold on unpaid seats ends at the bell."
        }
    ],
    "3": [
        {
            "passage": "In the hardware ledger, someone crossed out “twelve lamps” and wrote “eleven lamps and one shade.” The invoice total in the far column stayed untouched, and the supplier had not issued a separate credit note.\n\nAt the bottom of the margin, the clerk initialled only the new wording rather than the arithmetic column, leaving no note on how the figure had originally been split.",
            "q": "What does the correction establish?",
            "choices": [
                "The buyer received a refund",
                "The shade cost as much as a lamp",
                "The clerk inspected the goods",
                "The description of the goods changed"
            ],
            "ans": 3,
            "explain": "The text records a revised description and an unchanged total. Individual prices are absent."
        },
        {
            "passage": "Two archival photographs show the same corner shopfront from across the lane. In one print a brass station clock hangs in the display window; in the other, a tall ceramic vase stands on the same velvet riser.\n\nBoth prints bear the same year written in soft pencil on the back, yet neither gives a month, and the shopkeeper's granddaughter cannot recall when the clock was taken down for cleaning.",
            "q": "What would help establish which photograph came first?",
            "choices": [
                "The height of the window",
                "The price of the vase",
                "A dated record of the window display changing",
                "The photographer's favourite lens"
            ],
            "ans": 2,
            "explain": "A date linked to the change would place the displays in time."
        },
        {
            "passage": "“We had no complaints on Friday,” the steward wrote. Underneath, another hand added “Comment box at locksmith all day.”",
            "q": "What doubt does the second note raise?",
            "choices": [
                "The steward had taken Friday off",
                "Visitors may have lacked their usual way to complain",
                "Every visitor was unhappy",
                "The locksmith read all the comments"
            ],
            "ans": 1,
            "explain": "The box was absent, so silence is weak evidence of satisfaction."
        },
        {
            "passage": "The coastal route card allows forty minutes for the morning run from the depot to the pier, assuming light traffic along the quay.\n\nA pencilled note pinned beside the timetable reads “allow ten more on market mornings,” though the dispatcher left no explanation of whether stalls, parked vans, or extra passenger stops cause the slowdown.",
            "q": "Which claim goes beyond the route card?",
            "choices": [
                "Market stalls block the pier gate",
                "Extra time is advised on market mornings",
                "The ordinary allowance is forty minutes",
                "The note adds ten minutes"
            ],
            "ans": 0,
            "explain": "The note records a delay allowance and leaves its cause unspecified."
        },
        {
            "passage": "Every morning that week I sat by the kitchen window with a pocket notebook and wrote down each bird I heard calling from the garden, without stepping outside to count nests.\n\nAt noon the builders next door switched on a circular saw and my list stopped growing, though from my chair I could still see wings dipping above the privet hedge all afternoon.",
            "q": "What limits the afternoon record?",
            "choices": [
                "All birds left at noon",
                "The hedge disappeared",
                "The observer stopped looking outside",
                "The observer relied on sound amid noise"
            ],
            "ans": 3,
            "explain": "The saw affects what the observer can hear, and wings remain visible."
        }
    ]
}
  },
  {
    id: 'spatial-mirror',
    pillar: 'visual',
    skillId: 'visual',
    title: 'Mirrors, Turns & Painted Cubes',
    subtitle: "Track one corner or arrow through each flip or turn",
    readTime: '3 min',
    practiceLink: { world: 5, mechanic: 0, label: 'Play Mirror Studio' },
    concept: [
      "Do not try to flip the whole picture at once — pick one corner or arrow and track where it goes.",
      "Flips and turns differ.",
      "A vertical mirror swaps left and right at the same height, while a 90° turn moves the corner around the square."
    ],
    noteTitle: "Paper folding",
    keyIdea: "Every hole or mark mirrors across the fold line at the exact same distance on the other side.",
    trap: "Any point sitting directly on the fold line stays in place and does not move.",
    refTable: {
      headers: ['Painted Faces (n×n×n)', 'Formula', 'For 4×4×4 (64 cubes)'],
      rows: [
        ['3 faces (corners)', 'Always 8', '8'],
        ['2 faces (edges)', '12 × (n − 2)', '24'],
        ['1 face (centers)', '6 × (n − 2)²', '24'],
        ['0 faces (inner core)', '(n − 2)³', '8']
      ]
    },
    formulas: [
      { name: 'Clock Vertical Mirror', expr: 'Mirror Time = 11:60 − Actual Time', note: 'For 12:xx, use 23:60 − Actual Time.' },
      { name: 'Paper Fold Holes', expr: 'Total Holes = Punches × 2^(folds)', note: 'Each unfold doubles holes across the crease.' }
    ],
    examples: [
    {
        "q": "A dot is two squares left of a vertical mirror. Where is its image?",
        "steps": [
            "Trace straight across the mirror at the same height.",
            "Count two squares beyond the line."
        ],
        "ans": "Two squares to the right"
    },
    {
        "q": "An arrow points southwest. Which way does it point after a clockwise quarter-turn?",
        "steps": [
            "A quarter-turn moves through two positions on an eight-point compass.",
            "From southwest, pass west and reach northwest."
        ],
        "ans": "Northwest"
    }
],
    levels: {
      1: [
        { q: 'An arrow points East (→). After one 90° clockwise turn, where does it point?', choices: ['North (↑)', 'South (↓)', 'West (←)', 'East (→)'], ans: 1, explain: '90° clockwise from East is South.' },
        { q: 'An arrow points North (↑). After three 90° clockwise turns, where does it point?', choices: ['North (↑)', 'East (→)', 'South (↓)', 'West (←)'], ans: 3, explain: 'Three 90° CW turns = one 90° CCW turn → West.' },
        { q: 'An analog clock shows 3:00. What time appears in a vertical mirror?', choices: ['3:00', '6:00', '9:00', '12:00'], ans: 2, explain: '11:60 − 3:00 = 9:00.' },
        { q: 'A paper is folded in half once and 2 separate holes are punched. Holes when unfolded?', choices: ['2', '3', '4', '6'], ans: 2, explain: '2 × 2 = 4 holes.' },
        { q: 'A 3×3×3 painted cube is cut into 27 small cubes. How many have NO painted faces?', choices: ['0', '1', '6', '8'], ans: 1, explain: '(3 − 2)³ = 1.' }
      ],
      2: [
        { q: 'An analog clock shows 4:25. What time appears in a vertical mirror?', choices: ['7:25', '7:35', '8:25', '8:35'], ans: 1, explain: '11:60 − 4:25 = 7:35.' },
        { q: 'A square paper is folded in half twice (4 layers) and 2 holes are punched. Total holes when unfolded?', choices: ['4', '6', '8', '16'], ans: 2, explain: '2 × 2² = 8 holes.' },
        { q: 'A 4×4×4 painted cube is cut into 64 unit cubes. How many have NO painted faces?', choices: ['4', '6', '8', '16'], ans: 2, explain: '(4 − 2)³ = 2³ = 8.' },
        { q: 'A 4×4×4 painted cube is cut into 64 unit cubes. How many have exactly 2 painted faces?', choices: ['12', '16', '24', '32'], ans: 2, explain: '12 × (4 − 2) = 24.' },
        { q: 'On a standard die where opposite faces sum to 7, which face is opposite to 2?', choices: ['3', '4', '5', '6'], ans: 2, explain: 'Opposite faces on a standard die sum to 7 → 7 − 2 = 5.' }
      ],
      3: [
        { q: 'A 5×5×5 painted cube is cut into 125 unit cubes. How many have ONLY 1 painted face?', choices: ['24', '36', '54', '60'], ans: 2, explain: '6 × (5 − 2)² = 6 × 9 = 54.' },
        { q: 'A 5×5×5 painted cube is cut into 125 unit cubes. How many have at least 2 painted faces?', choices: ['36', '40', '44', '48'], ans: 2, explain: '3-face corners (8) + 2-face edges (12 × 3 = 36) = 44.' },
        { q: 'Which capital letter looks IDENTICAL in both a vertical mirror AND a water (horizontal) reflection?', choices: ['A', 'M', 'H', 'E'], ans: 2, explain: 'H has both vertical and horizontal symmetry; A/M lack horizontal, E lacks vertical.' },
        { q: 'An analog clock shows 12:20. What time appears in a vertical mirror?', choices: ['11:40', '12:40', '11:20', '1:40'], ans: 0, explain: '23:60 − 12:20 = 11:40.' },
        { q: 'A 3×3×3 cube is painted blue on its top and bottom faces, and red on its four side faces. Cut into 27 small cubes, how many have NO blue paint?', choices: ['9', '12', '15', '18'], ans: 0, explain: 'Top and bottom layers have blue paint; only the middle 3×3 horizontal layer (9 cubes) has no blue paint.' }
      ]
    }
  },
  {
    id: 'data-interpretation',
    pillar: 'visual',
    skillId: 'math',
    title: 'Data Interpretation & Grids',
    subtitle: "Check the units and column headers before calculating",
    readTime: '3 min',
    practiceLink: { world: 2, mechanic: 0, label: 'Play Pocket Sudoku' },
    concept: [
      "Read the table title and column units (like 'in thousands' or '%') before touching any numbers.",
      "Watch out for percentages.",
      "Never average two percentages from different-sized groups — convert them back to real counts first, add them, and then divide."
    ],
    noteTitle: "Pick the right denominator",
    keyIdea: "For 'share of total', divide by the exact row or column total named in the question.",
    trap: "Keep full numbers until the very last step — rounding too early can flip close answer choices.",
    formulas: [
      { name: 'Pie Chart Angle', expr: 'Angle = (% Share) × 3.6°', note: '10% = 36°, 25% = 90°, 15% = 54°.' },
      { name: 'Percentage Point vs % Growth', expr: '20% → 25% is +5 pp, but +25% relative growth', note: '(25 − 20)/20 = +25%.' },
      { name: 'Sum of Digits 1 to 9', expr: '9 × 10 / 2 = 45', note: 'Used in 3×3 Cross Sums.' }
    ],
    examples: [
    {
        "q": "Of 40 morning parcels, 90% arrive on time. Of 60 evening parcels, 80% do. Find the overall rate.",
        "steps": [
            "36 morning parcels and 48 evening parcels arrive on time.",
            "84 of the 100 parcels arrive on time."
        ],
        "ans": "84%"
    },
    {
        "q": "A kiosk sells 52 tickets on Friday and 65 on Saturday. Find the percentage rise.",
        "steps": [
            "Saturday adds 13 tickets over Friday.",
            "Divide 13 by Friday’s 52 and multiply by 100."
        ],
        "ans": "25%"
    }
],
    levels: {
      1: [
        { table: planetRotations, q: 'Using the table, about how many minutes longer does Mars take to rotate once than Earth?', choices: ['7 minutes', '42 minutes', '60 minutes', '70 minutes'], ans: 1, explain: 'Subtract the periods first: 24.6 − 23.9 = 0.7 hours. Each hour has 60 minutes, so the difference is about 42 minutes.' },
        { q: 'Sales rise from ₹25k in Feb to ₹30k in Mar. Percentage increase?', choices: ['15%', '20%', '22%', '25%'], ans: 1, explain: '(30 − 25)/25 × 100 = 20%.' },
        { q: 'A pie chart slice covers 25% of a budget. Central angle?', choices: ['45°', '72°', '90°', '108°'], ans: 2, explain: '25 × 3.6° = 90°.' },
        { q: 'Budget: Rent ₹12k, Food ₹8k, Travel ₹4k, Savings ₹6k (Total ₹30k). % spent on Rent?', choices: ['30%', '35%', '40%', '45%'], ans: 2, explain: '(12 / 30) × 100 = 40%.' },
        { q: 'Sum of all digits 1 to 9 in a 3×3 Cross Sums grid?', choices: ['36', '42', '45', '50'], ans: 2, explain: '9 × 10 / 2 = 45.' }
      ],
      2: [
        {
          table: quarterlySales,
          q: 'What percentage of total Q2 sales came from the West region?',
          choices: ['30%', '35%', '37.5%', '40%'],
          ans: 2,
          explain: 'Q2 total = 150 + 100 + 150 = 400. West share = 150 / 400 = 3/8 = 37.5%.'
        },
        {
          table: quarterlySales,
          q: 'Which region had the highest percentage growth from Q1 to Q2?',
          choices: ['North', 'South', 'West', 'North and South tied'],
          ans: 2,
          explain: 'North: +30/120 = 25%; South: +20/80 = 25%; West: +50/100 = 50%.'
        },
        { table: planetRotations, q: 'Using Earth as the baseline, by what percentage is the rotation period of Mars longer? Round to one decimal place.', choices: ['0.7%', '2.8%', '2.9%', '7.0%'], ans: 2, explain: 'The difference is 0.7 hours. Divide by Earth’s 23.9 hours and multiply by 100: 0.7 / 23.9 × 100 ≈ 2.9%.' },
        { q: 'In a 3×3 grid using 1–9 once each, Row 1 sums to 14 and Row 2 sums to 16. Row 3 sum?', choices: ['13', '14', '15', '16'], ans: 2, explain: '45 − (14 + 16) = 15.' },
        { q: 'Expenditure rose from ₹40,000 to ₹50,000 while income stayed ₹80,000. By how much did savings % drop (in percentage points)?', choices: ['10 pp', '12.5 pp', '15 pp', '20 pp'], ans: 1, explain: 'Old savings = 40k/80k = 50%; New savings = 30k/80k = 37.5% → drop of 12.5 percentage points.' }
      ],
      3: [
        {
          table: factoryOutput,
          q: 'How many NON-DEFECTIVE units did Plant A and Plant B produce together in 2025?',
          choices: ['1,095', '1,100', '1,107', '1,120'],
          ans: 2,
          explain: 'Plant A good = 500 × 0.96 = 480. Plant B good = 660 × 0.95 = 627. Total = 480 + 627 = 1,107.'
        },
        {
          table: factoryOutput,
          q: 'What is the ratio of Plant A’s defective units in 2025 to Plant B’s defective units in 2024?',
          choices: ['2 : 3', '3 : 4', '4 : 5', '5 : 6'],
          ans: 0,
          explain: 'Plant A 2025 defects = 4% of 500 = 20. Plant B 2024 defects = 5% of 600 = 30. Ratio = 20 : 30 = 2 : 3.'
        },
        { q: 'How many sets of three distinct digits from 1 to 9 sum to 22? Ignore order.', choices: ['1', '2', '3', '4'], ans: 1, explain: 'Without 9 the largest sum is 8 + 7 + 6 = 21. With 9 the other digits must sum to 13. Only 5 + 8 and 6 + 7 work.' },
        { q: 'Revenue grew 25% in 2024 and 20% in 2025 to reach ₹300 Cr. What was revenue in 2023?', choices: ['₹180 Cr', '₹200 Cr', '₹210 Cr', '₹225 Cr'], ans: 1, explain: 'R × 1.25 × 1.20 = 1.50 R = 300 ⇒ R = ₹200 Cr.' },
        { q: 'In a survey of 200 people, 120 like Tea, 110 like Coffee, and 50 like both. How many like NEITHER?', choices: ['10', '20', '30', '40'], ans: 1, explain: 'At least one = 120 + 110 − 50 = 180. Neither = 200 − 180 = 20.' }
      ]
    }
  }
];
