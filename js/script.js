/* =========================================================
   IFET QUANTUM SHIELD – 2026 — APPLICATION LOGIC
   ========================================================= */

const STORAGE_KEY = 'ifet_quantum_shield_2026_state';
const COMPETITION_DURATION = 60 * 60;

/* ---------------- DETERMINISTIC SESSION VARIATION ----------------
   Each browser session gets one stable seed (stored separately from the
   challenge state) so refreshing the page never reshuffles the student's
   specific numbers / variant — but a different session/device is likely
   to see a different combination of variable names, numbers and scenario
   framing for the same underlying bug pattern. */
function getSessionSeed(){
  try{
    let s = localStorage.getItem('ifet_quantum_shield_seed_2026');
    if(!s){ s = String(Math.floor(Math.random()*2147483646)+1); localStorage.setItem('ifet_quantum_shield_seed_2026', s); }
    return parseInt(s,10) || 42;
  }catch(e){ return 42; }
}
function mulberry32(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a>>>15, 1 | a);
    t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t;
    return ((t ^ t>>>14) >>> 0) / 4294967296;
  };
}
const SESSION_SEED = getSessionSeed();
function seededIndex(salt, modulo){
  if(modulo <= 1) return 0;
  const r = mulberry32(SESSION_SEED + salt)();
  return Math.floor(r * modulo);
}

/* ---------------- SYNTAX HIGHLIGHT ---------------- */
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function highlightPy(line){
  let l = esc(line);
  const commentIdx = l.indexOf('#');
  let code = l, comment = '';
  if(commentIdx !== -1){ code = l.slice(0,commentIdx); comment = l.slice(commentIdx); }
  code = code.replace(/(&quot;.*?&quot;|'[^']*')/g, m => `<span class="str">${m}</span>`);
  code = code.replace(/\b(def|return|if|elif|else|for|while|in|and|or|not|is|None|True|False|break|continue|import|from|class|pass)\b/g, m => `<span class="kw">${m}</span>`);
  code = code.replace(/\b(\d+\.?\d*)\b/g, m => `<span class="num">${m}</span>`);
  code = code.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\()/g, m => `<span class="fn">${m}</span>`);
  if(comment) code += `<span class="cm">${comment}</span>`;
  return code;
}
function renderCode(code, opts){
  opts = opts || {};
  const lines = code.replace(/^\n/,'').split('\n');
  let html = '';
  lines.forEach((line, idx) => {
    const n = idx+1;
    const isActive = opts.activeLine === n;
    const bpClass = opts.clickable ? 'ln bp' : 'ln';
    html += `<div class="code-line ${isActive?'line-active':''}" data-line="${n}">`+
            `<span class="${bpClass}" data-lineclick="${n}">${n}</span>`+
            `<span class="ct">${highlightPy(line) || '&nbsp;'}</span></div>`;
  });
  return html;
}

/* ---------------- ROUND 1 DATA ----------------
   Each question is authored as 2+ original, self-consistent variants.
   The variant actually shown is chosen deterministically from the session
   seed, so the same student always sees the same challenge on refresh,
   while different sessions are likely to see different surface details
   (scenario, variable names, numbers) around the same bug concept. */
const ROUND1_TEMPLATES = [
  { id:'r1q1', variants:[
    { type:'whathappens', scenario:'ATTENDANCE TRACKING',
      code:`def attendance_percentage(present_days, total_days):
    percentage = present_days / total_days * 100
    return percentage

days_present = [1, 1, 0, 1, 1, 1, 0]
total = 0
for i in range(1, len(days_present)):
    total += days_present[i]

print(attendance_percentage(total, len(days_present)))`,
      question:'What will happen when this program runs?',
      options:[
        {id:'a', text:'It prints the correct attendance percentage.'},
        {id:'b', text:'It prints an incorrect percentage — one day of attendance is silently left out of the total.'},
        {id:'c', text:'It raises a runtime error.'},
        {id:'d', text:'It runs forever without stopping.'}
      ], correct:['b'], multi:false
    },
    { type:'whathappens', scenario:'SENSOR NETWORK — UPTIME CHECK',
      code:`def uptime_percentage(active_hours, total_hours):
    percentage = active_hours / total_hours * 100
    return percentage

hourly_status = [1, 1, 1, 0, 1, 1, 0, 1]
active = 0
for i in range(1, len(hourly_status)):
    active += hourly_status[i]

print(uptime_percentage(active, len(hourly_status)))`,
      question:'What will happen when this program runs?',
      options:[
        {id:'a', text:'It prints the correct uptime percentage.'},
        {id:'b', text:'It prints an incorrect percentage — one hour of uptime is silently left out of the total.'},
        {id:'c', text:'It raises a runtime error.'},
        {id:'d', text:'It runs forever without stopping.'}
      ], correct:['b'], multi:false
    }
  ]},
  { id:'r1q2', variants:[
    { type:'expectedactual', scenario:'MANUFACTURING RECORDS — DAILY AVERAGE OUTPUT', expected:'24', actual:'18',
      briefing:{title:'MISSION BRIEFING', text:'A manufacturing line logs six output readings per shift. According to the production report, the daily average should read 24 units — but the dashboard is showing 18. Your task: find out why the number is off before the shift supervisor asks.'},
      code:`readings = [20, 25, 24, 22, 28, 25]
total = 0
count = 0
for r in readings:
    total += r
    count += 1
count += 2  # added buffer for calibration
average = total / count
print(average)`,
      question:'Which issue is most likely causing this difference?',
      options:[
        {id:'a', text:'The loop skips the first reading in the list.'},
        {id:'b', text:'The average formula uses the wrong arithmetic operator.'},
        {id:'c', text:'An extra value was added to the count after the loop, before the division.'},
        {id:'d', text:'The starting value of total is wrong.'}
      ], correct:['c'], multi:false
    },
    { type:'expectedactual', scenario:'ELECTRICITY USAGE — WEEKLY AVERAGE (kWh)', expected:'30', actual:'24',
      briefing:{title:'MISSION BRIEFING', text:'A residential feeder is supposed to report its true weekly average electricity usage. The dashboard suddenly drops from an expected 30 kWh/day to 24 kWh/day, but nobody changed a meter. Your task: find out why the average shifted.'},
      code:`units = [28, 30, 32, 29, 31, 30, 30, 30]
total = 0
count = 0
for u in units:
    total += u
    count += 1
count += 2  # added buffer for calibration
average = total / count
print(average)`,
      question:'Which issue is most likely causing this difference?',
      options:[
        {id:'a', text:'The loop skips the first reading in the list.'},
        {id:'b', text:'The average formula uses the wrong arithmetic operator.'},
        {id:'c', text:'An extra value was added to the count after the loop, before the division.'},
        {id:'d', text:'The starting value of total is wrong.'}
      ], correct:['c'], multi:false
    }
  ]},
  { id:'r1q3', variants:[
    { type:'findbug', scenario:'ELECTRICITY USAGE — PEAK & ALERT DETECTION',
      code:`readings = [45, 60, 55, 90, 30]
peak = readings[0]
for i in range(len(readings)):
    if readings[i] > peak:
        peak = readings[i]
    i = i + 1

threshold = 80
alert_count = 0
for r in readings:
    if r > threshold:
        alert_count = 1

print(peak, alert_count)`,
      question:'alert_count is always either 0 or 1, no matter how many readings exceed the threshold. Which line is actually responsible for this incorrect behavior?',
      options:[
        {id:'a', text:'"i = i + 1" inside the first loop'},
        {id:'b', text:'"alert_count = 1" inside the second loop'},
        {id:'c', text:'"peak = readings[0]" before the first loop'},
        {id:'d', text:'"threshold = 80"'}
      ], correct:['b'], multi:false
    },
    { type:'findbug', scenario:'MANUFACTURING — DEFECT DETECTION LOG',
      code:`readings = [12, 18, 15, 25, 9]
peak_output = readings[0]
for i in range(len(readings)):
    if readings[i] > peak_output:
        peak_output = readings[i]
    i = i + 1

defect_limit = 20
defect_count = 0
for r in readings:
    if r > defect_limit:
        defect_count = 1

print(peak_output, defect_count)`,
      question:'defect_count is always either 0 or 1, no matter how many readings exceed the limit. Which line is actually responsible for this incorrect behavior?',
      options:[
        {id:'a', text:'"i = i + 1" inside the first loop'},
        {id:'b', text:'"defect_count = 1" inside the second loop'},
        {id:'c', text:'"peak_output = readings[0]" before the first loop'},
        {id:'d', text:'"defect_limit = 20"'}
      ], correct:['b'], multi:false
    }
  ]},
  { id:'r1q4', variants:[
    { type:'twobugs', scenario:'NETWORK PACKET PROCESSING',
      briefing:{title:'MISSION BRIEFING', text:'A network gateway should keep only packets within the valid byte range (0–255) and silently drop anything else before totalling. Engineers report the summary print never appears — and a downstream service is receiving byte values it should never see. Investigate both issues.'},
      code:`def process_packets(packets):
    valid = []
    for p in packets:
        if p >= 0 or p < 256:
            valid.append(p)
    total = sum(valid)
    if total > 1000:
        print("Overflow risk")

packets = [10, 300, 250, -5, 128]
result = process_packets(packets)
print("Processed:", result)`,
      question:'This function has two separate issues. Select every correction that is required.',
      options:[
        {id:'a', text:"Change the condition's \"or\" to \"and\", so both bounds are enforced together."},
        {id:'b', text:'Add "return total" (or similar) at the end of the function.'},
        {id:'c', text:'Change "p < 256" to "p <= 256".'},
        {id:'d', text:'Change "sum(valid)" to "len(valid)".'}
      ], correct:['a','b'], multi:true
    },
    { type:'twobugs', scenario:'STUDENT SCORE VALIDATION',
      briefing:{title:'MISSION BRIEFING', text:"An exam portal should keep only realistic scores (0 to 100) before totalling a class's performance. A teacher reports the summary line never prints — and separately, suspicious scores like 130 and -10 seem to be sneaking into the total anyway. Investigate both issues."},
      code:`def process_scores(scores):
    valid = []
    for s in scores:
        if s >= 0 or s <= 100:
            valid.append(s)
    total = sum(valid)
    if total > 400:
        print("Class performing well")

scores = [45, 130, 88, -10, 95]
result = process_scores(scores)
print("Processed:", result)`,
      question:'This function has two separate issues. Select every correction that is required.',
      options:[
        {id:'a', text:"Change the condition's \"or\" to \"and\", so both bounds are enforced together."},
        {id:'b', text:'Add "return total" (or similar) at the end of the function.'},
        {id:'c', text:'Change "s <= 100" to "s < 100".'},
        {id:'d', text:'Change "sum(valid)" to "len(valid)".'}
      ], correct:['a','b'], multi:true
    }
  ]},
  { id:'r1q5', variants:[
    { type:'predictfirst', scenario:'STUDENT MARKS — GRADE BOUNDARY',
      code:`def get_grade(marks):
    if marks >= 90:
        return "A"
    elif marks > 75:
        return "B"
    elif marks >= 60:
        return "C"
    else:
        return "F"

print(get_grade(75))`,
      predictPrompt:'Before you look at the options: what do you expect get_grade(75) to print?',
      question:'What does get_grade(75) actually return, and why?',
      options:[
        {id:'a', text:'"B", because 75 is above the B cutoff.'},
        {id:'b', text:'"F", because the B condition uses ">" instead of ">=", so a score of exactly 75 does not qualify for B or A, and falls through to F.'},
        {id:'c', text:'"C", because 75 rounds down into the C range.'},
        {id:'d', text:'A syntax error, because elif cannot follow if in this order.'}
      ], correct:['b'], multi:false
    },
    { type:'predictfirst', scenario:'FEE WAIVER — ATTENDANCE ELIGIBILITY',
      code:`def get_eligibility(percentage):
    if percentage >= 90:
        return "Full Waiver"
    elif percentage > 75:
        return "Partial Waiver"
    elif percentage >= 60:
        return "Eligible"
    else:
        return "Not Eligible"

print(get_eligibility(75))`,
      predictPrompt:'Before you look at the options: what do you expect get_eligibility(75) to print?',
      question:'What does get_eligibility(75) actually return, and why?',
      options:[
        {id:'a', text:'"Partial Waiver", because 75 is above the partial-waiver cutoff.'},
        {id:'b', text:'"Not Eligible", because the partial-waiver condition uses ">" instead of ">=", so a value of exactly 75 does not qualify for the top two tiers, and falls through to the last case.'},
        {id:'c', text:'"Eligible", because 75 rounds down into that range.'},
        {id:'d', text:'A syntax error, because elif cannot follow if in this order.'}
      ], correct:['b'], multi:false
    }
  ]}
];
const ROUND1_QUESTIONS = ROUND1_TEMPLATES.map((t, idx) => {
  const v = t.variants[seededIndex(500 + idx, t.variants.length)];
  return Object.assign({ id:t.id }, v);
});

/* ---------------- ROUND 2 DATA ---------------- */
const ROUND2_PAIRS = [
  { id:'m1', left:'Program never stops when processing sensor data.', right:'Incorrect loop termination condition.', fix:'Correct the loop\u2019s exit condition so it eventually becomes false.' },
  { id:'m2', left:'Attendance total is one record less than expected.', right:'Incorrect range boundary in the loop.', fix:'Adjust the range so it includes the missing boundary value.' },
  { id:'m3', left:'average_marks() returns None instead of a number.', right:'Missing return statement.', fix:'Add a return statement for the computed value.' },
  { id:'m4', left:'Program crashes when the packet list has only one item.', right:'Missing edge-case handling for single-item input.', fix:'Add a check that handles single-item input separately.' },
  { id:'m5', left:'"list index out of range" while scanning electricity readings.', right:'Loop index exceeds the list size.', fix:'Check the index against the list length before accessing it.' }
];

/* ---------------- ROUND 3 DATA ----------------
   Numeric inputs are chosen from a small seeded pool per challenge so the
   exact list of readings/scores/usage varies session to session, while the
   bug pattern and the JS validation rules (which only inspect code
   structure, never specific numbers) stay identical and correct. */
const ROUND3_CHALLENGES = [
  {
    id:'r3c1', title:'SENSOR AVERAGE — CALIBRATION MODULE',
    valuePools:[[12, 15, 9, 20, 18], [16, 10, 22, 14, 19], [21, 13, 17, 8, 24]],
    buildOriginal: vals => `def average_reading(readings):
    total = 0
    for i in range(1, len(readings)):
        total = total + readings[i]
    count = len(readings)
    return total / count

data = [${vals.join(', ')}]
result = average_reading(data)
if result = 15:
    print("Normal range")
print(result)`,
    rules:[
      { name:'Loop includes the first reading (index 0)',
        test: c => /range\(\s*0\s*,\s*len\(\s*readings\s*\)\s*\)/.test(c) || /range\(\s*len\(\s*readings\s*\)\s*\)/.test(c),
        clue:'OBSERVATION: The first reading in the list never seems to make it into the total.' },
      { name:'Comparison operator corrected (== instead of =)',
        test: c => /if\s+result\s*==\s*15/.test(c) && !/if\s+result\s*=\s*15/.test(c.replace(/==/g,'')),
        clue:'OBSERVATION: The program halts before it can print anything at all — before the loop logic even matters.' }
    ]
  },
  {
    id:'r3c2', title:'PASS/FAIL COUNTER — EXAM RESULTS',
    valuePools:[[35, 88, 40, 91, 39, 60], [55, 72, 40, 95, 38, 64], [40, 82, 33, 90, 40, 58]],
    buildOriginal: vals => `def count_passes(marks_list, cutoff):
    passes = 0
    for marks in marks_list:
        if marks > cutoff:
            passes = passes + 1
        if marks < cutoff:
            fails = fails + 1
    return passes

scores = [${vals.join(', ')}]
pass_cutoff = 40
total_pass = count_passes(scores, pass_cutoff)
print("Students who passed:", total_pass)`,
    rules:[
      { name:'"fails" no longer used before being initialized',
        test: c => !/\bfails\s*=\s*fails\s*\+\s*1/.test(c) || /fails\s*=\s*0/.test(c),
        clue:'OBSERVATION: The program stops with an error partway through counting — it never reaches the final print statement.' },
      { name:'A score exactly at the cutoff is now counted as a pass',
        test: c => /marks\s*>=\s*(cutoff|pass_cutoff)/.test(c),
        clue:'OBSERVATION: A student who scored exactly at the cutoff value is not being counted as a pass.' }
    ]
  },
  {
    id:'r3c3', title:'ELECTRICITY BILLING — CUMULATIVE USAGE',
    valuePools:[[2, 3, 1, 4, 2], [3, 2, 4, 1, 3], [4, 1, 3, 2, 4]],
    buildOriginal: vals => `def total_usage(units_per_hour):
    hourly_cost = 6
    total = 0
    cost = 0
    for units in units_per_hour:
        total = units
        total += cost
    final_cost = total * hourly_cost
    return final_cost

usage = [${vals.join(', ')}]
bill = total_usage(usage)
print("Total bill:", bill)`,
    rules:[
      { name:'Total now accumulates across every hour instead of resetting',
        test: c => (/total\s*\+=\s*units/.test(c) || /total\s*=\s*total\s*\+\s*units/.test(c)) && !/total\s*=\s*units\s*(#.*)?$/m.test(c),
        clue:'OBSERVATION: The final bill only ever reflects the last hour of usage, no matter how many hours are in the list.' },
      { name:'Function still returns final_cost',
        test: c => /return\s+final_cost/.test(c),
        clue:'OBSERVATION: The function no longer returns a value.' }
    ]
  }
];
ROUND3_CHALLENGES.forEach((c, idx) => {
  const vals = c.valuePools[seededIndex(600 + idx, c.valuePools.length)];
  c.original = c.buildOriginal(vals);
});

/* ---------------- ROUND 4 DATA ---------------- */
const R4_CODE = `def average_of_valid(records):
    total = 0
    valid_count = 0
    i = 0
    while i < len(records):
        if records[i] != -1:
            total += records[i]
            valid_count += 1
        i += 1
        if records[i] == -1:
            i += 1
    return total / valid_count

sensor_log = [45, -1, 50, 60, -1, 55]
print(average_of_valid(sensor_log))`;

const R4_STATES = [
  { line:4, vars:{total:0, valid_count:0, i:0}, note:'i initialized to 0.' },
  { line:6, vars:{total:0, valid_count:0, i:0}, note:'records[0] = 45, not -1 \u2192 counted.' },
  { line:8, vars:{total:45, valid_count:1, i:0}, note:'total and valid_count updated.' },
  { line:10, vars:{total:45, valid_count:1, i:1}, note:'i incremented once. records[1] = -1, so it will be skipped by the extra check.' },
  { line:11, vars:{total:45, valid_count:1, i:2}, note:'i incremented a second time in the same pass.' },
  { line:8, vars:{total:95, valid_count:2, i:2}, note:'records[2] = 50 \u2192 counted. (records[3] is not -1, so the extra check does nothing this time.)' },
  { line:8, vars:{total:155, valid_count:3, i:3}, note:'records[3] = 60 \u2192 counted.' },
  { line:11, vars:{total:155, valid_count:3, i:5}, note:'records[4] = -1 triggers the extra increment again \u2014 i jumps from 4 to 5.' },
  { line:8, vars:{total:210, valid_count:4, i:5}, note:'records[5] = 55 \u2192 counted. i becomes 6 after line 9.' },
  { line:10, vars:{total:210, valid_count:4, i:6}, note:'ERROR: the program tries to read records[6], but the list only has indices 0\u20135.', error:'IndexError: list index out of range' }
];

const R4_STEPS = [
  { key:'observe', title:'STEP 1 \u2014 OBSERVE', prompt:'What unusual behavior did you observe while stepping through the program?',
    options:[
      {id:'a', text:'The program crashes with an index error before finishing.'},
      {id:'b', text:'The output is always negative.'},
      {id:'c', text:'The loop never terminates.'},
      {id:'d', text:'The wrong grade is printed.'}
    ], correct:['a'] },
  { key:'hypothesis', title:'STEP 2 \u2014 HYPOTHESIS', prompt:'What do you think is causing the issue?',
    options:[
      {id:'a', text:'The while condition never gets checked.'},
      {id:'b', text:'"i" is sometimes incremented twice in a single pass, eventually pushing it past the end of the list.'},
      {id:'c', text:'"total" is never reset between records.'},
      {id:'d', text:'"valid_count" starts at the wrong value.'}
    ], correct:['b'], allowText:true },
  { key:'investigate', title:'STEP 3 \u2014 INVESTIGATE', prompt:'Which line is suspicious, and which variable should you watch closely?',
    lineOptions:['Line 6 \u2014 if records[i] != -1:', 'Line 9 \u2014 i += 1', 'Line 10-11 \u2014 if records[i] == -1: i += 1', 'Line 12 \u2014 return total / valid_count'],
    lineCorrect:2,
    varOptions:['total', 'valid_count', 'i', 'records'],
    varCorrect:2 },
  { key:'rootcause', title:'STEP 4 \u2014 ROOT CAUSE', prompt:'Classify the error and identify its exact location.',
    errorTypes:['Syntax Error','Logical Error','Runtime Error','Boundary Error','Infinite Loop','State Update Error'],
    errorCorrect:'Boundary Error',
    lineOptions:['Line 6', 'Line 9', 'Lines 10-11', 'Line 12'],
    lineCorrect:2 },
  { key:'fix', title:'STEP 5 \u2014 FIX', prompt:'Write the corrected logic (or corrected line) that prevents the index error.',
    keywords:['len(records)', 'if'] }
];

/* ---------------- ROUND 5 DATA ---------------- */
const R5_CODE = `def process_records(records):
    """Process one batch of sensor records into a summary."""
    processed = []
    total = 0
    i = 0
    while i < len(records) - 1:
        record = records[i]
        if record is None:
            i += 1
            continue
        if record < 0:
            i += 1
            continue
        processed.append(record)
        total += record
        i += 1

    duplicate_check = []
    for r in processed:
        duplicate_check.append(r)
        duplicate_check.append(r)

    average = total / len(processed)

    summary = {
        "processed_count": len(processed),
        "total": total,
        "average": average,
        "duplicates_logged": duplicate_check
    }
    return summary


records_batch_1 = [102, 98, 105, -1, 110, None, 97]
records_batch_2 = [88]
records_batch_3 = []

print(process_records(records_batch_1))
print(process_records(records_batch_2))
print(process_records(records_batch_3))`;

const R5_EVIDENCE = [
  { id:'e1', text:'The last record in every batch never appears in the results.', relevant:true },
  { id:'e2', text:'Every value in duplicate_check appears exactly twice.', relevant:true },
  { id:'e3', text:'The average calculation crashes for records_batch_2 and records_batch_3.', relevant:true },
  { id:'e4', text:'The variable name "record" (singular) looks unusual next to "records" (plural).', relevant:false },
  { id:'e5', text:'Negative sensor readings, like -1, are filtered out before processing.', relevant:false },
  { id:'e6', text:'The function is missing type hints on its parameters.', relevant:false }
];

/* ---------------- ROUND INSTRUCTIONS DATA ---------------- */
const ROUND_INTRO = {
  1:{
    icon:'🔍', theme:1, eyebrow:'ROUND 1 OF 5',
    title:'ROUND 1 — BUG HUNT',
    mission:'You will investigate short pieces of code and identify unusual behavior. You may encounter syntax errors, logical errors, incorrect output, wrong conditions, infinite loops — and sometimes more than one line that looks suspicious.',
    important:'Do not simply choose the line that looks unusual. Read the entire code first.',
    flow:['What is the program supposed to do?','What is actually happening?','Why are they different?'],
    scoring:'Correct identification earns points. Incorrect answers may increase your incorrect-attempt count — so investigate before you commit.',
    tip:'The most suspicious-looking line is not always the real bug.',
    startBtn:'START BUG HUNT'
  },
  2:{
    icon:'🧩', theme:2, eyebrow:'ROUND 2 OF 5',
    title:'ROUND 2 — MATCH THE BUG',
    mission:'You will connect an observed behavior to the root cause that actually explains it — and see the fix once the pair is correct.',
    important:'Do not match based only on similar wording. Think about cause and effect: what could make the program behave exactly the way it was described?',
    flow:['OBSERVED BEHAVIOR','ROOT CAUSE','CORRECT FIX'],
    scoring:'Every correct pair earns points. Incorrect matches can be retried, but each wrong attempt is logged.',
    tip:'A symptom tells you what happened. It does not always tell you why it happened.',
    startBtn:'ENTER BUG MATCH LAB'
  },
  3:{
    icon:'🔧', theme:3, eyebrow:'ROUND 3 OF 5',
    title:'ROUND 3 — CODE REPAIR GARAGE',
    mission:'You will receive a small buggy program. Your task is to investigate and repair it directly inside the editor.',
    important:"You will NOT be told how many bugs exist. Fixing one error does not mean the program is completely correct — run the system tests again after every change.",
    flow:['RUN TEST','READ THE OBSERVATION','FORM A THEORY','EDIT AGAIN'],
    scoring:'Each system test you pass earns partial credit for that challenge. A failed test only gives you a clue, not the answer.',
    tip:'A program that works for one input is not necessarily correct.',
    startBtn:'ENTER CODE REPAIR GARAGE'
  },
  4:{
    icon:'🖥', theme:4, eyebrow:'ROUND 4 OF 5',
    title:'ROUND 4 — DEBUGGING SIMULATOR',
    mission:'You are entering an interactive debugging environment. Step through execution one line at a time and watch the variable inspector on the right.',
    important:'Do not randomly click through the execution. Watch exactly when a variable changes value in a way you did not expect.',
    flow:['OBSERVE','HYPOTHESIZE','INVESTIGATE','IDENTIFY ROOT CAUSE','FIX'],
    scoring:'Points are awarded at every stage of the process — observation, hypothesis, investigation, root cause, and fix — not just the final answer.',
    tip:'The line where you notice the problem may not be the line that caused it.',
    startBtn:'LAUNCH DEBUGGING SIMULATOR'
  },
  5:{
    icon:'⚠', theme:5, eyebrow:'FINAL ROUND',
    title:'FINAL ROUND — THE BLACK BOX',
    mission:'You are entering the final investigation. A larger data-processing system is producing incorrect behavior: missing records, duplicate data, wrong totals, and crashes on certain inputs.',
    important:'The system may contain multiple bugs and you will NOT be told how many. Some lines look suspicious but are not actually wrong — follow the evidence, not your instinct.',
    flow:['OBSERVE','COLLECT EVIDENCE','IDENTIFY SUSPICIOUS LINES','FORM A THEORY','ROOT CAUSE','PROPOSE FIX'],
    scoring:'Evidence selection, the quality of every bug report, and your final corrected code are all scored separately.',
    tip:'Do not search for errors randomly. Follow the evidence.',
    startBtn:'ENTER THE BLACK BOX',
    warning:true
  }
};
const ROUND_TARGET_SCREEN = {1:'round1',2:'round2',3:'round3',4:'round4',5:'round5'};

function renderInstructions(roundNum){
  state.ui.introRound = roundNum;
  applyRoundTheme(roundNum);
  const data = ROUND_INTRO[roundNum];
  const box = document.getElementById('instructions-body');
  let html = `<div class="intro-badge">${data.icon}</div>
    <div class="intro-eyebrow">${data.eyebrow} · ROUND INSTRUCTIONS</div>
    <div class="intro-title">${data.title}</div>`;
  if(data.warning){
    html += `<div class="unstable-banner">⚠ FINAL SYSTEM INVESTIGATION INITIATED — SYSTEM UNSTABLE ⚠</div>`;
  }
  html += `<div class="intro-card"><h3>YOUR MISSION</h3><p>${data.mission}</p></div>`;
  html += `<div class="intro-important"><h3>IMPORTANT</h3><p>${data.important}</p></div>`;
  html += `<div class="intro-card"><h3>${roundNum===4||roundNum===5?'DEBUGGING PROCESS':'THINK IN THIS ORDER'}</h3><div class="intro-flow">${data.flow.map((f,i)=>`<span class="fseg">${f}</span>${i<data.flow.length-1?'<span style="color:var(--text-dim);">→</span>':''}`).join('')}</div></div>`;
  html += `<div class="intro-card"><h3>SCORING</h3><p>${data.scoring}</p></div>`;
  html += `<div class="intro-tip"><b>DEBUGGER TIP</b>${data.tip}</div>`;
  html += `<div class="start-wrap" style="margin-top:0;"><button class="btn btn-primary" id="btn-intro-start">${data.icon} ${data.startBtn}</button></div>`;
  box.innerHTML = html;
  document.getElementById('btn-intro-start').addEventListener('click', () => {
    const target = ROUND_TARGET_SCREEN[roundNum];
    showScreen(target);
    renderCurrentScreen();
  });
  saveState();
}

const ZONE_UNLOCK_NAMES = {2:'MATCH THE BUG LAB',3:'CODE REPAIR GARAGE',4:'DEBUGGING SIMULATOR',5:'THE BLACK BOX'};
function renderTransition(fromRound){
  state.ui.transitionFrom = fromRound;
  applyRoundTheme(fromRound);
  const box = document.getElementById('transition-body');
  const nextRound = fromRound + 1;
  const isFinal = fromRound === 5;
  let html = `<div class="transition-check">${isFinal?'🏁':'✓'}</div>
    <h2>ROUND COMPLETE</h2>
    <h1>ANALYSIS COMPLETE</h1>
    <p class="tw-sub">You successfully completed:</p>
    <div class="zone-secured">✓ ${ROUND_LABEL_SHORT[fromRound]} — ZONE SECURED</div>`;
  if(!isFinal){
    html += `<div class="unlock-card">
      <div class="uc-eyebrow">NEXT MISSION UNLOCKED</div>
      <div class="uc-title">${ROUND_ICON[nextRound]} ${ZONE_UNLOCK_NAMES[nextRound]}</div>
    </div>`;
  } else {
    html += `<div class="unlock-card"><div class="uc-eyebrow">ALL ZONES SECURED</div><div class="uc-title">🏁 READY FOR FINAL REVIEW</div></div>`;
  }
  html += `<p class="motivational-line">"${randomMotivation()}"</p>
    <div class="start-wrap"><button class="btn btn-primary" id="btn-transition-continue">CONTINUE →</button></div>`;
  box.innerHTML = html;
  document.getElementById('btn-transition-continue').addEventListener('click', () => {
    if(isFinal){ showScreen('review'); renderCurrentScreen(); }
    else { showScreen('instructions'); renderInstructions(nextRound); }
  });
  saveState();
}

/* ---------------- STATE ---------------- */
function freshState(){
  return {
    started:false, submitted:false, currentScreen:'landing',
    timeRemaining: COMPETITION_DURATION, startedAt:null,
    incorrectAttempts:0,
    flagged:{},
    student:{ name:'', registerNumber:'', department:'', startTime:null },
    result:null,
    round1:{ index:0, answers:{}, predictions:{}, revealed:{} },
    round2:{ matched:{}, incorrect:0 },
    round3:{ index:0, code:ROUND3_CHALLENGES.map(c=>c.original), lastResults:[null,null,null], attempts:[0,0,0] },
    round4:{ simIndex:0, showSteps:false, stepIndex:0, answers:{} },
    round5:{ bugs:[ {id:1, observed:'', line:'', errorType:'', rootCause:'', fix:''} ], evidence:{}, finalFix:'', nextBugId:2 },
    scores:{ round1:0, round2:0, round3:0, round4:0, round5:0 },
    finalizedAt:null,
    ui:{ introRound:1, transitionFrom:null, motivation:'', gatedBriefings:{} }
  };
}
let state = freshState();
let timerHandle = null;

function saveState(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){ console.warn('autosave failed', e); }
}
function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return false;
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed !== 'object') return false;
    state = Object.assign(freshState(), parsed);
    return true;
  }catch(e){ return false; }
}

/* ---------------- SCREEN NAV ---------------- */
const SCREEN_IDS = ['landing','already-done','instructions','transition','round1','round2','round3','round4','round5','review','result'];
const ROUND_NAMES = {round1:'ROUND 1 — BUG HUNT', round2:'ROUND 2 — MATCH THE BUG', round3:'ROUND 3 — CODE REPAIR GARAGE', round4:'ROUND 4 — DEBUGGING SIMULATOR', round5:'FINAL ROUND — THE BLACK BOX'};
const ROUND_NUM = {round1:1, round2:2, round3:3, round4:4, round5:5};
const ROUND_ICON = {1:'🔍', 2:'🧩', 3:'🔧', 4:'🖥', 5:'⚠'};
const ROUND_LABEL_SHORT = {1:'BUG HUNT', 2:'BUG MATCH', 3:'CODE REPAIR', 4:'DEBUG SIM', 5:'BLACK BOX'};

function applyRoundTheme(roundNum){
  [1,2,3,4,5].forEach(n => document.body.classList.remove('theme-r'+n));
  if(roundNum) document.body.classList.add('theme-r'+roundNum);
}

function showScreen(name){
  state.currentScreen = name;
  SCREEN_IDS.forEach(id => {
    const el = document.getElementById('screen-'+id);
    if(el) el.classList.toggle('active', id===name);
  });
  const topbar = document.getElementById('topbar');
  if(name==='landing' || name==='result' || name==='already-done'){
    topbar.classList.add('hidden');
    applyRoundTheme(null);
  } else {
    topbar.classList.remove('hidden');
    updateTopbar();
  }
  window.scrollTo({top:0, behavior:'instant' in window ? 'instant':'auto'});
  saveState();
}

function updateTopbar(){
  let rn = ROUND_NUM[state.currentScreen];
  if(state.currentScreen === 'instructions') rn = state.ui.introRound;
  if(state.currentScreen === 'transition') rn = state.ui.transitionFrom;
  if(rn){
    applyRoundTheme(rn);
    document.getElementById('topbar-round-name').textContent = ROUND_NAMES['round'+rn] || '';
    document.getElementById('round-of-label').textContent = 'ROUND '+rn+' OF 5';
    const pct = Math.round((rn/5)*100);
    document.getElementById('round-pct-label').textContent = pct+'%';
    document.getElementById('progress-fill').style.width = pct+'%';
    renderMissionPath(rn);
  }
}

function renderMissionPath(activeRound){
  const box = document.getElementById('mission-path');
  const roundColors = {1:'var(--r1-a)',2:'var(--r2-a)',3:'var(--r3-a)',4:'var(--r4-a)',5:'var(--r5-a)'};
  let html = '';
  for(let n=1; n<=5; n++){
    const done = n < activeRound || (n===activeRound && state.currentScreen==='transition');
    const current = n === activeRound && state.currentScreen !== 'transition';
    html += `<div class="mp-node ${done?'done':''} ${current?'current':''}" style="--mp-color:${roundColors[n]};">
      <div class="mp-icon">${done?'✓':ROUND_ICON[n]}</div>
      <div class="mp-label">${ROUND_LABEL_SHORT[n]}</div>
    </div>`;
    if(n<5) html += `<div class="mp-line ${n<activeRound?'done':''}"></div>`;
  }
  box.innerHTML = html;
}

function showToast(msg, tone){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (tone?(' tone-'+tone):'');
  clearTimeout(showToast._h);
  showToast._h = setTimeout(() => { t.classList.remove('show'); }, 2600);
}

const MOTIVATIONAL_MESSAGES = [
  'Nice observation.',
  'Keep investigating.',
  "Don't trust the first suspicious line.",
  'Follow the data.',
  'Every bug leaves evidence.',
  'Think before changing the code.',
  'A failed test is useful information.',
  "Debuggers investigate. They don't guess."
];
function randomMotivation(){
  return MOTIVATIONAL_MESSAGES[Math.floor(Math.random()*MOTIVATIONAL_MESSAGES.length)];
}

/* ---------------- TIMER ---------------- */
function formatTime(sec){
  sec = Math.max(0, Math.floor(sec));
  const m = Math.floor(sec/60), s = sec%60;
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
}
let _warned10 = false, _warned5 = false;
function startTimer(){
  if(timerHandle) clearInterval(timerHandle);
  updateTimerDisplay();
  _warned10 = state.timeRemaining < 600; _warned5 = state.timeRemaining < 300;
  timerHandle = setInterval(() => {
    if(state.submitted){ clearInterval(timerHandle); return; }
    state.timeRemaining -= 1;
    if(state.timeRemaining <= 0){
      state.timeRemaining = 0;
      updateTimerDisplay();
      clearInterval(timerHandle);
      autoFinishChallenge();
      return;
    }
    if(state.timeRemaining === 600 && !_warned10){ _warned10 = true; showToast('⚠ 10 minutes remaining', 'warning'); }
    if(state.timeRemaining === 300 && !_warned5){ _warned5 = true; showToast('⚠ 5 minutes remaining — wrap up!', 'critical'); }
    updateTimerDisplay();
    if(state.timeRemaining % 5 === 0) saveState();
  }, 1000);
}
function updateTimerDisplay(){
  const box = document.getElementById('timer-box');
  const disp = document.getElementById('timer-display');
  disp.textContent = formatTime(state.timeRemaining);
  box.classList.remove('warn','crit');
  if(state.timeRemaining <= 300) box.classList.add('crit');
  else if(state.timeRemaining <= 600) box.classList.add('warn');
}
function autoFinishChallenge(){
  computeAllScores();
  state.submitted = true;
  state.finalizedAt = Date.now();
  saveState();
  renderResult();
  showScreen('result');
  downloadResult();
}

/* =========================================================
   ROUND 1 — BUG HUNT
   ========================================================= */
function renderRound1(){
  const q = ROUND1_QUESTIONS[state.round1.index];
  const panel = document.getElementById('r1-panel');
  state.round1.revealed = state.round1.revealed || {};
  const typeLabels = {whathappens:'WHAT HAPPENS?', expectedactual:'EXPECTED VS ACTUAL', findbug:'FIND THE REAL BUG', twobugs:'TWO BUGS', predictfirst:'PREDICT FIRST'};
  const flagKey = 'r1-'+q.id;
  const isFlagged = !!state.flagged[flagKey];

  let html = `<div class="q-meta">
    <span class="q-count">CHALLENGE ${state.round1.index+1} OF ${ROUND1_QUESTIONS.length}</span>
    <span class="q-type-tag">${typeLabels[q.type]}</span>
  </div>`;

  if(q.briefing && !state.round1.revealed[q.id]){
    html += `<div class="briefing-card">
      <h4>📋 ${q.briefing.title}</h4>
      <p>${q.briefing.text}</p>
      <div class="briefing-gate"><button class="btn btn-ghost btn-sm" id="briefing-investigate">🔍 INVESTIGATE</button></div>
    </div>`;
    panel.innerHTML = html;
    document.getElementById('briefing-investigate').addEventListener('click', () => {
      state.round1.revealed[q.id] = true;
      saveState();
      renderRound1();
    });
    document.getElementById('r1-prev').disabled = state.round1.index === 0;
    document.getElementById('r1-next').textContent = state.round1.index === ROUND1_QUESTIONS.length-1 ? 'COMPLETE ROUND 1 →' : 'NEXT →';
    const flagBtn0 = document.getElementById('r1-flag');
    flagBtn0.classList.toggle('flagged', isFlagged);
    flagBtn0.textContent = isFlagged ? '🚩 FLAGGED' : '🚩 FLAG FOR REVIEW';
    return;
  }

  html += `<div class="scenario-tag">${q.scenario}</div>`;
  html += `<div class="code-block">${renderCode(q.code)}</div>`;

  if(q.type === 'expectedactual'){
    html += `<div class="eo-block">
      <div class="eo-card exp"><div class="eo-l">EXPECTED OUTPUT</div><div class="eo-v">${q.expected}</div></div>
      <div class="eo-card act"><div class="eo-l">ACTUAL OUTPUT</div><div class="eo-v">${q.actual}</div></div>
    </div>`;
  }

  if(q.type === 'predictfirst'){
    const savedPred = state.round1.predictions[q.id] || '';
    html += `<div class="predict-box">
      <div style="font-size:13px;color:var(--text-muted);">${q.predictPrompt}</div>
      <input type="text" id="predict-input" placeholder="Type what you expect to be printed..." value="${savedPred.replace(/"/g,'&quot;')}">
    </div>`;
  }

  html += `<div class="qtext">${q.question}</div>`;
  const savedAns = state.round1.answers[q.id] || [];
  html += `<div class="opt-list">`;
  q.options.forEach(o => {
    const sel = savedAns.includes(o.id);
    html += `<div class="opt ${q.multi?'multi':''} ${sel?'selected':''}" data-opt="${o.id}">
      <span class="ok"></span><span class="opt-text">${o.text}</span>
    </div>`;
  });
  html += `</div>`;

  panel.innerHTML = html;

  panel.querySelectorAll('.opt').forEach(el => {
    el.addEventListener('click', () => {
      const optId = el.getAttribute('data-opt');
      let ans = state.round1.answers[q.id] || [];
      if(q.multi){
        if(ans.includes(optId)) ans = ans.filter(a=>a!==optId);
        else ans = ans.concat([optId]);
      } else {
        ans = [optId];
      }
      state.round1.answers[q.id] = ans;
      saveState();
      renderRound1();
    });
  });

  const predictInput = document.getElementById('predict-input');
  if(predictInput){
    predictInput.addEventListener('input', () => {
      state.round1.predictions[q.id] = predictInput.value;
      saveState();
    });
  }

  document.getElementById('r1-prev').disabled = state.round1.index === 0;
  document.getElementById('r1-next').textContent = state.round1.index === ROUND1_QUESTIONS.length-1 ? 'COMPLETE ROUND 1 →' : 'NEXT →';
  const flagBtn = document.getElementById('r1-flag');
  flagBtn.classList.toggle('flagged', isFlagged);
  flagBtn.textContent = isFlagged ? '🚩 FLAGGED' : '🚩 FLAG FOR REVIEW';
}

document.getElementById('r1-prev').addEventListener('click', () => {
  if(state.round1.index > 0){ state.round1.index -= 1; renderRound1(); saveState(); }
});
document.getElementById('r1-next').addEventListener('click', () => {
  if(state.round1.index < ROUND1_QUESTIONS.length-1){
    state.round1.index += 1; renderRound1(); saveState();
  } else {
    showScreen('transition');
    renderTransition(1);
  }
});
document.getElementById('r1-flag').addEventListener('click', () => {
  const q = ROUND1_QUESTIONS[state.round1.index];
  const key = 'r1-'+q.id;
  state.flagged[key] = !state.flagged[key];
  saveState();
  renderRound1();
});

function scoreRound1(){
  let earned = 0;
  const per = 15 / ROUND1_QUESTIONS.length;
  ROUND1_QUESTIONS.forEach(q => {
    const ans = state.round1.answers[q.id] || [];
    if(ans.length === 0) return;
    const correctSet = q.correct.slice().sort().join(',');
    const ansSet = ans.slice().sort().join(',');
    if(correctSet === ansSet) earned += per;
    else if(q.multi){
      const hits = ans.filter(a=>q.correct.includes(a)).length;
      const wrong = ans.filter(a=>!q.correct.includes(a)).length;
      earned += Math.max(0, (hits/q.correct.length) * per - wrong*(per*0.25));
    }
  });
  return Math.round(earned*100)/100;
}

/* =========================================================
   ROUND 2 — MATCH THE BUG
   ========================================================= */
let r2Order = { left:null, right:null };
let r2Selected = { left:null, right:null };

function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}

function renderRound2(){
  if(!r2Order.left){
    r2Order.left = shuffle(ROUND2_PAIRS.map(p=>p.id));
    r2Order.right = shuffle(ROUND2_PAIRS.map(p=>p.id));
  }
  const leftCol = document.getElementById('match-left');
  const rightCol = document.getElementById('match-right');
  leftCol.innerHTML = ''; rightCol.innerHTML = '';

  r2Order.left.forEach(id => {
    const pair = ROUND2_PAIRS.find(p=>p.id===id);
    const locked = !!state.round2.matched[id];
    const div = document.createElement('div');
    div.className = 'match-item ' + (locked?'locked':'') + (r2Selected.left===id?' sel':'');
    div.dataset.id = id; div.dataset.side='left';
    div.innerHTML = `${pair.left}${locked?`<div class="fix-line">FIX: ${pair.fix}</div>`:''}`;
    if(!locked) div.addEventListener('click', () => onMatchClick('left', id));
    leftCol.appendChild(div);
  });

  r2Order.right.forEach(id => {
    const pair = ROUND2_PAIRS.find(p=>p.id===id);
    const locked = !!state.round2.matched[id];
    const div = document.createElement('div');
    div.className = 'match-item ' + (locked?'locked':'') + (r2Selected.right===id?' sel':'');
    div.dataset.id = id; div.dataset.side='right';
    div.innerHTML = `${pair.right}`;
    if(!locked) div.addEventListener('click', () => onMatchClick('right', id));
    rightCol.appendChild(div);
  });

  const matchedCount = Object.keys(state.round2.matched).length;
  document.getElementById('match-progress').textContent = `${matchedCount} of ${ROUND2_PAIRS.length} matched · ${state.round2.incorrect} incorrect attempts`;

  if(matchedCount === ROUND2_PAIRS.length){
    setTimeout(() => { document.getElementById('modal-insight').classList.add('active'); }, 500);
  }
}

function onMatchClick(side, id){
  r2Selected[side] = id;
  renderRound2();
  if(r2Selected.left && r2Selected.right){
    const leftId = r2Selected.left, rightId = r2Selected.right;
    if(leftId === rightId){
      state.round2.matched[leftId] = true;
      r2Selected = {left:null, right:null};
      saveState();
      renderRound2();
      showToast('✓ Match confirmed — ' + randomMotivation(), 'success');
    } else {
      state.round2.incorrect += 1;
      state.incorrectAttempts += 1;
      const leftEl = document.querySelector(`.match-item[data-side="left"][data-id="${leftId}"]`);
      const rightEl = document.querySelector(`.match-item[data-side="right"][data-id="${rightId}"]`);
      if(leftEl) leftEl.classList.add('shake');
      if(rightEl) rightEl.classList.add('shake');
      saveState();
      showToast('⚠ SYSTEM ANOMALY DETECTED — not a match', 'warning');
      setTimeout(() => {
        r2Selected = {left:null, right:null};
        renderRound2();
      }, 500);
    }
  }
}

document.getElementById('btn-continue-r3').addEventListener('click', () => {
  document.getElementById('modal-insight').classList.remove('active');
  showScreen('transition');
  renderTransition(2);
});

function scoreRound2(){
  const matchedCount = Object.keys(state.round2.matched).length;
  const base = (matchedCount / ROUND2_PAIRS.length) * 15;
  const penalty = Math.min(5, state.round2.incorrect * 0.4);
  return Math.max(0, Math.round((base-penalty)*100)/100);
}

/* =========================================================
   ROUND 3 — FIX THE CODE
   ========================================================= */
function renderRound3(){
  const idx = state.round3.index;
  const ch = ROUND3_CHALLENGES[idx];
  const panel = document.getElementById('r3-panel');
  document.getElementById('r3-counter').textContent = `CHALLENGE ${idx+1} OF ${ROUND3_CHALLENGES.length}`;

  let html = `<div class="scenario-tag">${ch.title}</div>`;
  html += `<div class="editor-wrap">
    <div class="editor-head"><span>challenge_${idx+1}.py</span><span>attempts: ${state.round3.attempts[idx]}</span></div>
    <textarea class="code-editor" id="r3-editor" spellcheck="false">${esc(state.round3.code[idx])}</textarea>
  </div>`;

  const results = state.round3.lastResults[idx];
  if(results){
    html += `<div class="test-results">`;
    results.forEach((r,i) => {
      html += `<div class="test-row ${r.pass?'pass':'fail'}"><span>TEST ${i+1} — ${ch.rules[i].name}</span><span>${r.pass?'PASSED':'FAILED'}</span></div>`;
    });
    html += `</div>`;
    const firstFail = results.find(r=>!r.pass);
    if(firstFail){
      html += `<div class="clue-box"><div class="cl">OBSERVATION</div><p>${firstFail.clue}</p></div>`;
    } else {
      html += `<div class="clue-box" style="background:var(--success-soft);border-color:rgba(52,211,153,.4);"><div class="cl" style="color:var(--success);">ALL TESTS PASSED</div><p>Nice tracing. Move on to the next challenge whenever you're ready.</p></div>`;
    }
  }

  panel.innerHTML = html;

  document.getElementById('r3-editor').addEventListener('input', (e) => {
    state.round3.code[idx] = e.target.value;
    saveState();
  });

  const allPassed = results && results.every(r=>r.pass);
  document.getElementById('r3-next').classList.toggle('hidden', !allPassed && idx < ROUND3_CHALLENGES.length);
  document.getElementById('r3-next').textContent = idx === ROUND3_CHALLENGES.length-1 ? 'COMPLETE ROUND 3 →' : 'NEXT CHALLENGE →';
}

document.getElementById('r3-check').addEventListener('click', () => {
  const idx = state.round3.index;
  const ch = ROUND3_CHALLENGES[idx];
  const code = state.round3.code[idx];
  const results = ch.rules.map(rule => ({ pass: !!rule.test(code), clue: rule.clue }));
  state.round3.lastResults[idx] = results;
  state.round3.attempts[idx] += 1;
  if(!results.every(r=>r.pass)){
    state.incorrectAttempts += 1;
    showToast('⚠ SYSTEM ANOMALY DETECTED', 'critical');
  } else {
    showToast('✓ ALL TESTS PASSED — ' + randomMotivation(), 'success');
  }
  saveState();
  renderRound3();
});
document.getElementById('r3-reset').addEventListener('click', () => {
  const idx = state.round3.index;
  state.round3.code[idx] = ROUND3_CHALLENGES[idx].original;
  state.round3.lastResults[idx] = null;
  saveState();
  renderRound3();
});
document.getElementById('r3-next').addEventListener('click', () => {
  if(state.round3.index < ROUND3_CHALLENGES.length-1){
    state.round3.index += 1;
    saveState();
    renderRound3();
  } else {
    showScreen('transition');
    renderTransition(3);
  }
});

function scoreRound3(){
  let earned = 0;
  const perChallenge = 20 / ROUND3_CHALLENGES.length;
  ROUND3_CHALLENGES.forEach((ch, idx) => {
    const results = state.round3.lastResults[idx];
    if(!results) return;
    const passCount = results.filter(r=>r.pass).length;
    earned += (passCount / ch.rules.length) * perChallenge;
  });
  return Math.round(earned*100)/100;
}

/* =========================================================
   ROUND 4 — DEBUGGING SIMULATOR
   ========================================================= */
function renderRound4Sim(){
  const panel = document.getElementById('r4-sim-panel');
  const si = state.round4.simIndex;
  const st = R4_STATES[si];

  let html = `<div class="scenario-tag">DATA ANALYSIS — average_of_valid()</div>`;
  html += `<div class="sim-grid">
    <div>
      <div class="code-block">${renderCode(R4_CODE, {activeLine: st.line})}</div>
    </div>
    <div>
      <div style="font-family:var(--mono);font-size:11px;letter-spacing:.1em;color:var(--text-dim);margin-bottom:8px;">VARIABLE INSPECTOR</div>
      <table class="var-table"><thead><tr><th>NAME</th><th>VALUE</th></tr></thead><tbody>
        ${Object.entries(st.vars).map(([k,v]) => `<tr><td class="vname">${k}</td><td class="vval">${v===null?'—':v}</td></tr>`).join('')}
      </tbody></table>
      <div class="sim-status ${st.error?'err':''}">${st.error ? '⚠ '+st.error : st.note}</div>
      <div class="sim-controls">
        <button class="btn btn-ghost btn-sm" id="r4-reset">↺ RESET</button>
        <button class="btn btn-primary btn-sm" id="r4-step">STEP →</button>
        <button class="btn btn-ghost btn-sm" id="r4-continue">CONTINUE ▶▶</button>
      </div>
      <div style="font-family:var(--mono);font-size:11.5px;color:var(--text-dim);margin-top:10px;">Step ${si+1} of ${R4_STATES.length}</div>
    </div>
  </div>`;
  panel.innerHTML = html;

  document.getElementById('r4-reset').addEventListener('click', () => { state.round4.simIndex = 0; saveState(); renderRound4Sim(); });
  document.getElementById('r4-step').addEventListener('click', () => {
    if(state.round4.simIndex < R4_STATES.length-1) state.round4.simIndex += 1;
    else { state.round4.showSteps = true; }
    saveState(); renderRound4Sim(); renderRound4Steps();
  });
  document.getElementById('r4-continue').addEventListener('click', () => {
    state.round4.simIndex = R4_STATES.length-1;
    state.round4.showSteps = true;
    saveState(); renderRound4Sim(); renderRound4Steps();
  });

  document.getElementById('r4-steps-panel').classList.toggle('hidden', !state.round4.showSteps);
}

function renderRound4Steps(){
  if(!state.round4.showSteps) return;
  const panel = document.getElementById('r4-steps-panel');
  const idx = state.round4.stepIndex;
  const step = R4_STEPS[idx];
  const ans = state.round4.answers[step.key] || {};

  let nav = `<div class="step-nav">`;
  R4_STEPS.forEach((s,i) => {
    const done = !!state.round4.answers[s.key] && state.round4.answers[s.key].done;
    nav += `<span class="step-dot ${i===idx?'current':''} ${done?'done':''}">${s.title.split('—')[0].trim()}</span>`;
  });
  nav += `</div>`;

  let body = `<div class="round-eyebrow" style="margin-bottom:6px;">${step.title}</div>`;
  body += `<div class="qtext">${step.prompt}</div>`;

  if(step.key === 'observe' || step.key === 'hypothesis'){
    body += `<div class="opt-list">`;
    step.options.forEach(o => {
      const sel = (ans.selected||[]).includes(o.id);
      body += `<div class="opt ${sel?'selected':''}" data-opt="${o.id}"><span class="ok"></span><span class="opt-text">${o.text}</span></div>`;
    });
    body += `</div>`;
    if(step.allowText){
      body += `<label class="field-label">Optional — explain your reasoning</label><textarea class="answer-box" id="r4-text">${esc(ans.text||'')}</textarea>`;
    }
  }

  if(step.key === 'investigate'){
    body += `<label class="field-label">Which line is suspicious?</label>
      <select class="sel-input" id="r4-line-sel"><option value="">— select a line —</option>${step.lineOptions.map((o,i)=>`<option value="${i}" ${ans.lineIdx===i?'selected':''}>${o}</option>`).join('')}</select>`;
    body += `<label class="field-label">Which variable should be observed?</label>
      <select class="sel-input" id="r4-var-sel"><option value="">— select a variable —</option>${step.varOptions.map((o,i)=>`<option value="${i}" ${ans.varIdx===i?'selected':''}>${o}</option>`).join('')}</select>`;
  }

  if(step.key === 'rootcause'){
    body += `<label class="field-label">Error type</label>
      <select class="sel-input" id="r4-err-sel"><option value="">— select —</option>${step.errorTypes.map(t=>`<option ${ans.errType===t?'selected':''}>${t}</option>`).join('')}</select>`;
    body += `<label class="field-label">Incorrect line</label>
      <select class="sel-input" id="r4-line2-sel"><option value="">— select —</option>${step.lineOptions.map((o,i)=>`<option value="${i}" ${ans.lineIdx===i?'selected':''}>${o}</option>`).join('')}</select>`;
    body += `<label class="field-label">Explanation</label>
      <textarea class="answer-box" id="r4-explain">${esc(ans.explain||'')}</textarea>`;
  }

  if(step.key === 'fix'){
    body += `<textarea class="answer-box" id="r4-fix" style="min-height:130px;">${esc(ans.text||'')}</textarea>`;
  }

  let nav2 = `<div class="nav-row">
    <button class="btn btn-ghost" id="r4s-prev" ${idx===0?'disabled':''}>← PREVIOUS STEP</button>
    <button class="btn btn-primary" id="r4s-next">${idx===R4_STEPS.length-1?'COMPLETE ROUND 4 →':'NEXT STEP →'}</button>
  </div>`;

  panel.innerHTML = nav + body + nav2;

  panel.querySelectorAll('.opt').forEach(el => {
    el.addEventListener('click', () => {
      const optId = el.getAttribute('data-opt');
      let a = state.round4.answers[step.key] || {};
      a.selected = a.selected && a.selected.includes(optId) ? [] : [optId];
      a.done = true;
      state.round4.answers[step.key] = a;
      saveState();
      renderRound4Steps();
    });
  });
  const txt = document.getElementById('r4-text');
  if(txt) txt.addEventListener('input', () => { const a = state.round4.answers[step.key]||{}; a.text = txt.value; a.done=true; state.round4.answers[step.key]=a; saveState(); });
  const ls = document.getElementById('r4-line-sel');
  if(ls) ls.addEventListener('change', () => { const a = state.round4.answers[step.key]||{}; a.lineIdx = ls.value===''?null:parseInt(ls.value); a.done = a.lineIdx!==null && a.varIdx!=null; state.round4.answers[step.key]=a; saveState(); });
  const vs = document.getElementById('r4-var-sel');
  if(vs) vs.addEventListener('change', () => { const a = state.round4.answers[step.key]||{}; a.varIdx = vs.value===''?null:parseInt(vs.value); a.done = a.lineIdx!=null && a.varIdx!==null; state.round4.answers[step.key]=a; saveState(); });
  const es = document.getElementById('r4-err-sel');
  if(es) es.addEventListener('change', () => { const a = state.round4.answers[step.key]||{}; a.errType = es.value; a.done = !!a.errType; state.round4.answers[step.key]=a; saveState(); });
  const ls2 = document.getElementById('r4-line2-sel');
  if(ls2) ls2.addEventListener('change', () => { const a = state.round4.answers[step.key]||{}; a.lineIdx = ls2.value===''?null:parseInt(ls2.value); state.round4.answers[step.key]=a; saveState(); });
  const exp = document.getElementById('r4-explain');
  if(exp) exp.addEventListener('input', () => { const a = state.round4.answers[step.key]||{}; a.explain = exp.value; state.round4.answers[step.key]=a; saveState(); });
  const fx = document.getElementById('r4-fix');
  if(fx) fx.addEventListener('input', () => { const a = state.round4.answers[step.key]||{}; a.text = fx.value; a.done = fx.value.trim().length>3; state.round4.answers[step.key]=a; saveState(); });

  document.getElementById('r4s-prev').addEventListener('click', () => { if(idx>0){ state.round4.stepIndex -=1; saveState(); renderRound4Steps(); } });
  document.getElementById('r4s-next').addEventListener('click', () => {
    if(idx < R4_STEPS.length-1){ state.round4.stepIndex += 1; saveState(); renderRound4Steps(); }
    else { showScreen('transition'); renderTransition(4); }
  });
}

function scoreRound4(){
  let pts = 0;
  const a = state.round4.answers;
  if(a.observe && a.observe.selected && a.observe.selected[0]===R4_STEPS[0].correct[0]) pts += 5;
  if(a.hypothesis && a.hypothesis.selected && a.hypothesis.selected[0]===R4_STEPS[1].correct[0]) pts += 5;
  if(a.investigate && a.investigate.lineIdx===R4_STEPS[2].lineCorrect) pts += 2.5;
  if(a.investigate && a.investigate.varIdx===R4_STEPS[2].varCorrect) pts += 2.5;
  if(a.rootcause && a.rootcause.errType===R4_STEPS[3].errorCorrect) pts += 2.5;
  if(a.rootcause && a.rootcause.lineIdx===R4_STEPS[3].lineCorrect) pts += 2.5;
  if(a.fix && a.fix.text){
    const t = a.fix.text.toLowerCase();
    const hits = R4_STEPS[4].keywords.filter(k=>t.includes(k.toLowerCase())).length;
    pts += (hits / R4_STEPS[4].keywords.length) * 5;
  }
  return Math.min(25, Math.round(pts*100)/100);
}

/* =========================================================
   ROUND 5 — FINAL DEBUGGING CHALLENGE
   ========================================================= */
const R5_ERROR_TYPES = ['Syntax Error','Logical Error','Runtime Error','Boundary Error','Infinite Loop','State Update Error'];

function renderRound5(){
  document.getElementById('r5-code').innerHTML = renderCode(R5_CODE, {clickable:true});
  document.querySelectorAll('#r5-code .ln.bp').forEach(el => {
    el.addEventListener('click', () => {
      const n = el.getAttribute('data-lineclick');
      el.classList.toggle('active');
      const lastBug = state.round5.bugs[state.round5.bugs.length-1];
      if(lastBug){
        lastBug.line = n;
        saveState();
        renderRound5Bugs();
      }
    });
  });

  renderRound5Evidence();
  renderRound5Bugs();

  const ff = document.getElementById('r5-final-fix');
  ff.value = state.round5.finalFix || '';
  ff.oninput = () => { state.round5.finalFix = ff.value; saveState(); };
}

function renderRound5Evidence(){
  const box = document.getElementById('r5-evidence');
  box.innerHTML = '';
  R5_EVIDENCE.forEach(ev => {
    const checked = !!state.round5.evidence[ev.id];
    const div = document.createElement('div');
    div.className = 'evidence-item ' + (checked?'checked':'');
    div.innerHTML = `<span class="chk"></span><span>${ev.text}</span>`;
    div.addEventListener('click', () => {
      state.round5.evidence[ev.id] = !state.round5.evidence[ev.id];
      saveState();
      renderRound5Evidence();
    });
    box.appendChild(div);
  });
}

function renderRound5Bugs(){
  const box = document.getElementById('r5-bugs');
  box.innerHTML = '';
  state.round5.bugs.forEach((bug, i) => {
    const card = document.createElement('div');
    card.className = 'bug-card';
    card.innerHTML = `
      <div class="bug-num"><span>BUG #${i+1}</span>${state.round5.bugs.length>1?`<button class="remove-bug" data-idx="${i}">✕ remove</button>`:''}</div>
      <label class="field-label">Observed behavior</label>
      <textarea class="answer-box" data-field="observed" data-idx="${i}" style="min-height:56px;">${esc(bug.observed)}</textarea>
      <label class="field-label">Suspected line number</label>
      <input class="text-input" data-field="line" data-idx="${i}" value="${esc(bug.line)}" placeholder="e.g. 6">
      <label class="field-label">Error type</label>
      <select class="sel-input" data-field="errorType" data-idx="${i}">
        <option value="">— select —</option>
        ${R5_ERROR_TYPES.map(t=>`<option ${bug.errorType===t?'selected':''}>${t}</option>`).join('')}
      </select>
      <label class="field-label">Root cause</label>
      <textarea class="answer-box" data-field="rootCause" data-idx="${i}" style="min-height:56px;">${esc(bug.rootCause)}</textarea>
      <label class="field-label">Proposed fix</label>
      <textarea class="answer-box" data-field="fix" data-idx="${i}" style="min-height:56px;">${esc(bug.fix)}</textarea>
    `;
    box.appendChild(card);
  });

  box.querySelectorAll('[data-field]').forEach(el => {
    el.addEventListener('input', () => {
      const idx = parseInt(el.getAttribute('data-idx'));
      const field = el.getAttribute('data-field');
      state.round5.bugs[idx][field] = el.value;
      saveState();
    });
    if(el.tagName === 'SELECT'){
      el.addEventListener('change', () => {
        const idx = parseInt(el.getAttribute('data-idx'));
        state.round5.bugs[idx].errorType = el.value;
        saveState();
      });
    }
  });
  box.querySelectorAll('.remove-bug').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-idx'));
      state.round5.bugs.splice(idx,1);
      saveState();
      renderRound5Bugs();
    });
  });
}

document.getElementById('r5-add-bug').addEventListener('click', () => {
  state.round5.bugs.push({ id: state.round5.nextBugId++, observed:'', line:'', errorType:'', rootCause:'', fix:'' });
  saveState();
  renderRound5Bugs();
});

document.getElementById('r5-finish').addEventListener('click', () => { showScreen('transition'); renderTransition(5); });

function scoreRound5(){
  let pts = 0;
  // Evidence board — up to 8 points (relevant selections credited, irrelevant lightly penalized)
  let evPts = 0;
  R5_EVIDENCE.forEach(ev => {
    const sel = !!state.round5.evidence[ev.id];
    if(ev.relevant && sel) evPts += 2.4;
    if(!ev.relevant && sel) evPts -= 0.6;
  });
  pts += Math.max(0, Math.min(8, evPts));

  // Bug investigation board — up to 9 points, based on how thoroughly the entries are filled in
  let bugPts = 0;
  const perBug = 9 / Math.max(1, Math.min(3, state.round5.bugs.length));
  state.round5.bugs.slice(0,3).forEach(bug => {
    let filled = 0, fields = ['observed','line','errorType','rootCause','fix'];
    fields.forEach(f => { if(bug[f] && String(bug[f]).trim().length>2) filled += 1; });
    bugPts += (filled/fields.length) * perBug;
  });
  pts += Math.min(9, bugPts);

  // Final fix — up to 8 points, keyword based
  const fix = (state.round5.finalFix||'').toLowerCase();
  const keyChecks = [
    /len\(records\)\s*-\s*1/.test(fix) ? 0 : (/len\(records\)/.test(fix) ? 2.7 : 0),
    /len\(processed\)\s*==\s*0|len\(processed\)\s*>\s*0|if\s+not\s+processed/.test(fix) ? 2.7 : 0,
    !/duplicate_check\.append\(r\)\s*\n\s*duplicate_check\.append\(r\)/.test(state.round5.finalFix||'') && fix.trim().length>15 ? 2.6 : 0
  ];
  pts += keyChecks.reduce((a,b)=>a+b,0);

  return Math.round(Math.min(25,pts)*100)/100;
}

/* =========================================================
   REVIEW / SUBMIT
   ========================================================= */
function renderReview(){
  const box = document.getElementById('review-rounds');
  const names = ['ROUND 1 — BUG HUNT','ROUND 2 — MATCH THE BUG','ROUND 3 — CODE REPAIR','ROUND 4 — DEBUGGING SIMULATOR','ROUND 5 — THE BLACK BOX'];
  box.innerHTML = names.map(n => `<div class="review-row"><span class="rr-name">${n}</span><span class="status-pill done">COMPLETED</span></div>`).join('');

  const flaggedCount = Object.values(state.flagged).filter(Boolean).length;
  const unanswered = ROUND1_QUESTIONS.filter(q => !(state.round1.answers[q.id]||[]).length).length;

  document.getElementById('review-flagged').textContent = flaggedCount;
  document.getElementById('review-unanswered').textContent = unanswered;
  document.getElementById('review-time').textContent = formatTime(state.timeRemaining);
}

document.getElementById('btn-back-review').addEventListener('click', () => { showScreen('round5'); });
document.getElementById('btn-final-submit').addEventListener('click', () => {
  const box = document.getElementById('submit-student-summary');
  box.innerHTML = `
    <div class="eo-card" style="grid-column:1/-1;text-align:left;"><div class="eo-l">STUDENT NAME</div><div class="eo-v" style="font-size:16px;">${esc(state.student.name)}</div></div>
    <div class="eo-card" style="grid-column:1/-1;text-align:left;"><div class="eo-l">REGISTER NUMBER</div><div class="eo-v" style="font-size:16px;">${esc(state.student.registerNumber)}</div></div>
    <div class="eo-card" style="grid-column:1/-1;text-align:left;"><div class="eo-l">DEPARTMENT</div><div class="eo-v" style="font-size:16px;">${esc(state.student.department)}</div></div>`;
  document.getElementById('modal-submit-confirm').classList.add('active');
});
document.getElementById('btn-cancel-submit').addEventListener('click', () => {
  document.getElementById('modal-submit-confirm').classList.remove('active');
});
document.getElementById('btn-yes-submit').addEventListener('click', () => {
  document.getElementById('modal-submit-confirm').classList.remove('active');
  if(timerHandle) clearInterval(timerHandle);
  computeAllScores();
  state.submitted = true;
  state.finalizedAt = Date.now();
  saveState();
  renderResult();
  showScreen('result');
  downloadResult();
});

function computeAllScores(){
  state.scores.round1 = scoreRound1();
  state.scores.round2 = scoreRound2();
  state.scores.round3 = scoreRound3();
  state.scores.round4 = scoreRound4();
  state.scores.round5 = scoreRound5();
  state.result = buildResultRecord();
}

function generateSubmissionCode(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for(let i=0;i<6;i++) code += chars[Math.floor(Math.random()*chars.length)];
  return 'IFET-QS2026-' + code;
}

const ROUND_INSIGHT_DEFS = [
  {key:'round1', max:15, name:'Round 1 — Bug Hunt',
    strong:'Your strongest skill was identifying bugs quickly through code observation.',
    weak:'Spend more time carefully reading code before selecting an answer — the first suspicious line is not always the real bug.'},
  {key:'round2', max:15, name:'Round 2 — Match the Bug',
    strong:'You were excellent at connecting program symptoms with their underlying causes.',
    weak:'You may benefit from spending more time connecting program symptoms with their underlying causes.'},
  {key:'round3', max:20, name:'Round 3 — Code Repair Garage',
    strong:'You showed a strong ability to repair broken logic using system test feedback.',
    weak:'Your next focus area should be testing small programs with boundary and edge-case inputs.'},
  {key:'round4', max:25, name:'Round 4 — Debugging Simulator',
    strong:'You demonstrated strong step-by-step debugging and program flow analysis.',
    weak:'Practice tracing variables one line at a time rather than jumping to conclusions.'},
  {key:'round5', max:25, name:'Round 5 — The Black Box',
    strong:'You showed strong root-cause analysis when working with larger programs.',
    weak:'Work on distinguishing suspicious-looking code from the line that is actually responsible.'}
];
function generateInsights(){
  const s = state.scores;
  const ratios = ROUND_INSIGHT_DEFS.map(r => Object.assign({}, r, {ratio: s[r.key]/r.max}));
  const sorted = ratios.slice().sort((a,b)=>b.ratio-a.ratio);
  const best = sorted[0], worst = sorted[sorted.length-1];
  const insights = [];
  if(best.ratio >= 0.6) insights.push(best.strong);
  if(worst.key !== best.key && worst.ratio < 0.75) insights.push(worst.weak);
  const second = sorted[1];
  if(second && second.key !== best.key && second.ratio >= 0.6 && insights.length < 4 && insights.indexOf(second.strong) === -1) insights.push(second.strong);
  if(state.incorrectAttempts >= 6 && insights.length < 4){
    insights.push('A higher number of incorrect attempts suggests trying a hypothesis before editing — read each observation fully before changing code.');
  }
  if(insights.length < 2){
    insights.push('Consistent performance across all five rounds — a well-rounded debugging approach.');
  }
  return insights.slice(0,4);
}

function buildResultRecord(){
  const s = state.scores;
  const total = Math.round((s.round1+s.round2+s.round3+s.round4+s.round5)*10)/10;
  let performanceLevel = 'DEBUGGING APPRENTICE';
  if(total >= 90) performanceLevel = 'EXCEPTIONAL DEBUGGER';
  else if(total >= 75) performanceLevel = 'STRONG DEBUGGER';
  else if(total >= 50) performanceLevel = 'DEVELOPING DEBUGGER';
  const startMs = state.student.startTime || Date.now();
  const submitMs = Date.now();
  const timeTakenSec = Math.max(0, Math.round((submitMs - startMs) / 1000));
  const submissionCode = (state.result && state.result.submissionCode) ? state.result.submissionCode : generateSubmissionCode();
  return {
    studentName: state.student.name,
    registerNumber: state.student.registerNumber,
    department: state.student.department,
    startTime: new Date(startMs).toISOString(),
    submitTime: new Date(submitMs).toISOString(),
    timeTaken: formatTime(timeTakenSec),
    timeTakenSec: timeTakenSec,
    round1Score: Math.round(s.round1*10)/10,
    round2Score: Math.round(s.round2*10)/10,
    round3Score: Math.round(s.round3*10)/10,
    round4Score: Math.round(s.round4*10)/10,
    round5Score: Math.round(s.round5*10)/10,
    totalScore: total,
    percentage: total,
    performanceLevel: performanceLevel,
    insights: generateInsights(),
    submissionCode: submissionCode,
    incorrectAttempts: state.incorrectAttempts,
    flaggedCount: Object.values(state.flagged).filter(Boolean).length
  };
}

function sanitizeForFilename(str){
  return String(str||'').trim().replace(/[^a-zA-Z0-9]+/g, '').slice(0, 40) || 'Student';
}

function buildResultCertificateHTML(){
  const r = state.result || buildResultRecord();
  const tierColor = r.totalScore >= 90 ? '#1a9c5c' : r.totalScore >= 75 ? '#0d7a94' : r.totalScore >= 50 ? '#c97a1a' : '#7c4fd1';
  const rows = [
    ['ROUND 1 — BUG HUNT', r.round1Score, 15],
    ['ROUND 2 — MATCH THE BUG', r.round2Score, 15],
    ['ROUND 3 — CODE REPAIR GARAGE', r.round3Score, 20],
    ['ROUND 4 — DEBUGGING SIMULATOR', r.round4Score, 25],
    ['ROUND 5 — THE BLACK BOX', r.round5Score, 25]
  ];
  const rowsHtml = rows.map(([name, score, max]) => {
    const strong = (score/max) >= 0.75;
    return `<tr${strong ? ' style="background:#e8f8ee;"' : ''}><td style="padding:10px 14px;border-bottom:1px solid #e5e5e5;">${name}</td><td style="padding:10px 14px;border-bottom:1px solid #e5e5e5;text-align:right;font-weight:700;${strong ? 'color:#1a9c5c;' : ''}">${score} / ${max}</td></tr>`;
  }).join('');
  const insightsHtml = r.insights.map(i => `<li style="margin-bottom:8px;">${esc(i)}</li>`).join('');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<title>IFET QUANTUM SHIELD – 2026 Result — ${esc(r.registerNumber)}</title>
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f4f6f9;color:#1a2230;margin:0;padding:40px 20px;}
  .cert{max-width:720px;margin:0 auto;background:#fff;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.08);overflow:hidden;border:1px solid #e2e6ec;}
  .cert-head{background:linear-gradient(120deg,#0d1b2a,#1b2f45);color:#fff;padding:34px 36px 28px;text-align:center;}
  .cert-head .college{font-size:13px;letter-spacing:.14em;opacity:.75;text-transform:uppercase;}
  .cert-head h1{font-size:26px;margin:8px 0 4px;letter-spacing:.02em;}
  .cert-head .sub{font-size:13px;opacity:.7;letter-spacing:.1em;text-transform:uppercase;margin-top:6px;}
  .cert-body{padding:32px 36px;}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;margin-bottom:24px;}
  .info-item .lbl{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8a93a3;margin-bottom:3px;}
  .info-item .val{font-size:15px;font-weight:600;}
  hr{border:none;border-top:1px solid #e5e5e5;margin:22px 0;}
  table{width:100%;border-collapse:collapse;margin-bottom:10px;}
  .final-score{text-align:center;padding:22px;border-radius:12px;background:${tierColor}14;border:1px solid ${tierColor}55;margin:22px 0;}
  .final-score .num{font-size:44px;font-weight:800;color:${tierColor};}
  .final-score .lvl{font-size:14px;letter-spacing:.1em;text-transform:uppercase;color:${tierColor};margin-top:4px;font-weight:700;}
  .insight-list{padding-left:20px;font-size:14px;line-height:1.6;}
  .footer{text-align:center;font-size:11px;color:#9aa3b2;margin-top:26px;letter-spacing:.05em;}
  .subcode{text-align:center;font-family:monospace;font-size:13px;letter-spacing:.08em;color:#556;background:#f0f2f6;border-radius:8px;padding:8px;margin-top:18px;}
  @media print{ body{background:#fff;padding:0;} .cert{box-shadow:none;border:none;} }
</style></head>
<body>
  <div class="cert">
    <div class="cert-head">
      <div class="college">IFET College of Engineering</div>
      <h1>QUANTUM SHIELD – 2026</h1>
      <div class="sub">Official Student Result</div>
    </div>
    <div class="cert-body">
      <div class="info-grid">
        <div class="info-item"><div class="lbl">Student Name</div><div class="val">${esc(r.studentName)}</div></div>
        <div class="info-item"><div class="lbl">Register Number</div><div class="val">${esc(r.registerNumber)}</div></div>
        <div class="info-item"><div class="lbl">Department</div><div class="val">${esc(r.department)}</div></div>
        <div class="info-item"><div class="lbl">Time Taken</div><div class="val">${esc(r.timeTaken)}</div></div>
        <div class="info-item"><div class="lbl">Challenge Started</div><div class="val">${new Date(r.startTime).toLocaleString()}</div></div>
        <div class="info-item"><div class="lbl">Challenge Submitted</div><div class="val">${new Date(r.submitTime).toLocaleString()}</div></div>
      </div>
      <hr>
      <h3 style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#556;margin-bottom:10px;">Round-Wise Performance</h3>
      <table>${rowsHtml}</table>
      <div class="final-score">
        <div class="num">${r.totalScore} / 100</div>
        <div class="lvl">${esc(r.performanceLevel)} · ${r.percentage}%</div>
      </div>
      <h3 style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#556;margin-bottom:10px;">Debugging Insight</h3>
      <ul class="insight-list">${insightsHtml}</ul>
      <div class="subcode">SUBMISSION CODE: ${esc(r.submissionCode)}</div>
      <div class="footer">Generated locally from IFET QUANTUM SHIELD – 2026. This record is a student result summary, not an officially verified examination certificate — final judging remains with event organizers.</div>
    </div>
  </div>
</body></html>`;
}

function downloadResult(){
  try{
    const r = state.result || buildResultRecord();
    const html = buildResultCertificateHTML();
    const blob = new Blob([html], {type:'text/html'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const fname = `IFET_QuantumShield2026_Result_${sanitizeForFilename(r.registerNumber)}_${sanitizeForFilename(r.studentName)}.html`;
    a.href = url; a.download = fname;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }catch(e){
    console.warn('Result download failed', e);
    return false;
  }
}

/* =========================================================
   RESULT SCREEN
   ========================================================= */
function renderResult(){
  const s = state.scores;
  if(!state.result) state.result = buildResultRecord();
  const r = state.result;
  const total = Math.round((s.round1+s.round2+s.round3+s.round4+s.round5)*10)/10;

  document.getElementById('result-student-name').textContent = state.student.name || '—';
  document.getElementById('result-student-regno').textContent = state.student.registerNumber || '—';
  document.getElementById('result-student-dept').textContent = state.student.department || '—';
  document.getElementById('result-start-time').textContent = r.startTime ? new Date(r.startTime).toLocaleString() : '—';
  document.getElementById('result-submit-time').textContent = r.submitTime ? new Date(r.submitTime).toLocaleString() : '—';
  document.getElementById('result-time-taken').textContent = r.timeTaken || '—';
  document.getElementById('result-percentage').textContent = r.percentage + '%';
  document.getElementById('result-submission-code').textContent = r.submissionCode || '—';
  document.getElementById('result-insight-list').innerHTML = (r.insights || []).map(i => `<li>${i}</li>`).join('');

  let tier = {cls:'apprentice', ring:'ring-apprentice', label:'DEBUGGING APPRENTICE'};
  if(total >= 90) tier = {cls:'exceptional', ring:'ring-exceptional', label:'⚡ EXCEPTIONAL DEBUGGER'};
  else if(total >= 75) tier = {cls:'strong', ring:'ring-strong', label:'STRONG DEBUGGER'};
  else if(total >= 50) tier = {cls:'developing', ring:'ring-developing', label:'DEVELOPING DEBUGGER'};
  document.getElementById('tier-badge-wrap').innerHTML = `<span class="tier-badge tier-${tier.cls}">${tier.label}</span>`;
  const ring = document.getElementById('score-ring');
  ring.classList.remove('ring-exceptional','ring-strong','ring-developing','ring-apprentice');
  ring.classList.add(tier.ring);
  animateScoreCount(total);

  const timeUsed = COMPETITION_DURATION - state.timeRemaining;
  document.getElementById('result-time-used').textContent = formatTime(timeUsed);
  document.getElementById('result-incorrect').textContent = state.incorrectAttempts;
  document.getElementById('result-flagged').textContent = Object.values(state.flagged).filter(Boolean).length;

  const grid = document.getElementById('round-score-grid');
  const maxes = {round1:15, round2:15, round3:20, round4:25, round5:25};
  const labels = {round1:'ROUND 1', round2:'ROUND 2', round3:'ROUND 3', round4:'ROUND 4', round5:'ROUND 5'};
  grid.innerHTML = Object.keys(maxes).map(k => `<div class="rs-card"><div class="rn">${labels[k]}</div><div class="rv">${Math.round(s[k]*10)/10} / ${maxes[k]}</div></div>`).join('');

  // Debugging profile — derived from category performance
  const observation = clampPct(( (s.round1/15) + ((state.round4.answers.observe && state.round4.answers.observe.selected && state.round4.answers.observe.selected[0]===R4_STEPS[0].correct[0])?1:0) ) / 2 * 100);
  const logical = clampPct( ((s.round2/15) + (s.round3/20)) / 2 * 100 );
  const rootCauseAnalysis = clampPct( ((s.round4/25) + (s.round5/25)) / 2 * 100 );
  const edgeCase = clampPct( edgeCaseScore() * 100 );

  const profile = [
    {label:'OBSERVATION SKILL', pct: observation},
    {label:'LOGICAL REASONING', pct: logical},
    {label:'ROOT CAUSE ANALYSIS', pct: rootCauseAnalysis},
    {label:'EDGE CASE DETECTION', pct: edgeCase}
  ];
  document.getElementById('profile-bars').innerHTML = profile.map(p => `
    <div class="bar-row">
      <div class="br-top"><span class="bl">${p.label}</span><span class="bp">${Math.round(p.pct)}%</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${p.pct}%"></div></div>
    </div>`).join('');

  const strongest = profile.reduce((a,b)=> b.pct>a.pct?b:a);
  const weakest = profile.reduce((a,b)=> b.pct<a.pct?b:a);
  const strongText = {
    'OBSERVATION SKILL':'You performed particularly well at noticing unusual behavior directly from code and traces.',
    'LOGICAL REASONING':'You performed particularly well at reasoning through matching root causes and repairing broken logic.',
    'ROOT CAUSE ANALYSIS':'You performed particularly well at tracing execution back to the exact line responsible for a bug.',
    'EDGE CASE DETECTION':'You performed particularly well in identifying loop, boundary, and edge-case related errors.'
  };
  const weakText = {
    'OBSERVATION SKILL':'Spend more time carefully reading output and traces before jumping to conclusions.',
    'LOGICAL REASONING':'Practice tracing loops and conditionals step by step rather than skimming for the answer.',
    'ROOT CAUSE ANALYSIS':'Work on distinguishing suspicious-looking code from the line that is actually responsible.',
    'EDGE CASE DETECTION':'Spend more time testing empty, single-item, and boundary inputs before trusting a solution.'
  };
  document.getElementById('strongest-area-text').textContent = strongText[strongest.label];
  document.getElementById('weakest-area-text').textContent = weakText[weakest.label];

  const habitBox = document.getElementById('habit-insight-box');
  if(state.incorrectAttempts >= 6){
    habitBox.style.display = 'block';
    document.getElementById('habit-insight-text').textContent = 'Try forming a hypothesis before changing multiple parts of the code — a higher number of incorrect attempts usually means a guess was made before the evidence was fully read.';
  } else {
    habitBox.style.display = 'none';
  }
}

document.getElementById('btn-download-result').addEventListener('click', () => { downloadResult(); });
document.getElementById('btn-print-result').addEventListener('click', () => { window.print(); });

function animateScoreCount(target){
  const numEl = document.getElementById('final-score-num');
  const ring = document.getElementById('score-ring');
  const duration = 900;
  const t0 = performance.now();
  function step(now){
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased * 10) / 10;
    numEl.textContent = val;
    ring.style.setProperty('--pct', Math.min(100, target * eased));
    if(p < 1) requestAnimationFrame(step);
    else { numEl.textContent = target; ring.style.setProperty('--pct', Math.min(100, target)); }
  }
  requestAnimationFrame(step);
}

function clampPct(v){ if(isNaN(v)) return 50; return Math.max(5, Math.min(98, Math.round(v))); }

function edgeCaseScore(){
  // r1q5 (boundary), r3 challenges rule sets involving boundaries, r5 evidence about crashes/empty input
  let hits = 0, total = 0;
  total += 1; if((state.round1.answers['r1q5']||[])[0] === 'b') hits += 1;
  total += 1; const r3c1res = state.round3.lastResults[0]; if(r3c1res && r3c1res[0] && r3c1res[0].pass) hits += 1;
  total += 1; const r3c2res = state.round3.lastResults[1]; if(r3c2res && r3c2res[1] && r3c2res[1].pass) hits += 1;
  total += 1; if(state.round5.evidence['e3']) hits += 1;
  total += 1; if(state.round5.evidence['e1']) hits += 1;
  return total ? hits/total : 0.5;
}

/* =========================================================
   BOOTSTRAP
   ========================================================= */
const DEPT_QUERY_MAP = {
  cse:'CSE', ece:'ECE', it:'IT', eee:'EEE', mech:'MECH',
  cyber:'CSE (Cyber Security)', csecyber:'CSE (Cyber Security)', 'cyber-security':'CSE (Cyber Security)',
  aiml:'AIML', aids:'AIDS'
};
function autoPreselectDepartment(){
  try{
    const params = new URLSearchParams(window.location.search);
    let raw = (params.get('dept') || '').trim().toLowerCase();
    if(!raw){
      // fall back to checking the filename/path for a department hint,
      // e.g. index-cse.html or /aiml/index.html
      const path = window.location.pathname.toLowerCase();
      raw = Object.keys(DEPT_QUERY_MAP).find(code => path.includes(code)) || '';
    }
    if(raw && DEPT_QUERY_MAP[raw]){
      const sel = document.getElementById('reg-dept');
      if(sel) sel.value = DEPT_QUERY_MAP[raw];
    }
  }catch(e){ /* no-op if URL parsing unsupported */ }
}
autoPreselectDepartment();

document.getElementById('btn-start-challenge').addEventListener('click', () => {
  const nameEl = document.getElementById('reg-name');
  const regnoEl = document.getElementById('reg-regno');
  const deptEl = document.getElementById('reg-dept');
  const confirmEl = document.getElementById('reg-confirm');
  const errBox = document.getElementById('reg-error');

  const name = nameEl.value.trim();
  const regno = regnoEl.value.trim();
  const dept = deptEl.value;
  const confirmed = confirmEl.checked;

  const missing = [];
  if(!name) missing.push('Student Name');
  if(!regno) missing.push('Register Number');
  if(!dept) missing.push('Department');
  if(!confirmed) missing.push('the individual-completion confirmation checkbox');

  if(missing.length){
    errBox.textContent = '⚠ Please complete the following before starting: ' + missing.join(', ') + '.';
    errBox.classList.remove('show');
    void errBox.offsetWidth; // restart animation
    errBox.classList.add('show');
    return;
  }
  errBox.classList.remove('show');

  state.student = { name, registerNumber:regno, department:dept, startTime: Date.now() };
  state.started = true;
  state.timeRemaining = COMPETITION_DURATION;
  state.ui.introRound = 1;
  saveState();
  showScreen('instructions');
  renderInstructions(1);
  startTimer();
});

document.getElementById('btn-view-my-result').addEventListener('click', () => {
  showScreen('result');
  renderResult();
});
document.getElementById('btn-download-from-done').addEventListener('click', () => {
  downloadResult();
});

function renderAlreadyDone(){
  const sub = document.getElementById('already-done-sub');
  if(state.student && state.student.name){
    sub.textContent = `This browser has a finalized submission on record for ${state.student.name} (${state.student.registerNumber}). Your answers are locked and cannot be edited further.`;
  }
}

function renderCurrentScreen(){
  switch(state.currentScreen){
    case 'instructions': renderInstructions(state.ui.introRound || 1); break;
    case 'transition': renderTransition(state.ui.transitionFrom || 1); break;
    case 'round1': renderRound1(); break;
    case 'round2': renderRound2(); break;
    case 'round3': renderRound3(); break;
    case 'round4': renderRound4Sim(); renderRound4Steps(); break;
    case 'round5': renderRound5(); break;
    case 'review': renderReview(); break;
    case 'result': renderResult(); break;
    case 'already-done': renderAlreadyDone(); break;
  }
}

function initFloatingSymbols(){
  const layer = document.getElementById('bg-symbols');
  if(!layer || layer.childElementCount) return;
  const glyphs = ['{}','()','[]','<>','//;','def','for','if','#','*','λ','Σ','bug','fix','>>>','===','!=','&&','||','0x','>>','<<'];
  const colors = ['#22e3ff','#c4a1ff','#3dff9a','#ffc857','#ff5e7a','#ff7a59','#5aa7ff','#b8f24a'];
  const count = window.matchMedia('(max-width:640px)').matches ? 14 : 28;
  for(let i=0;i<count;i++){
    const el = document.createElement('span');
    el.textContent = glyphs[i % glyphs.length];
    const size = 11 + Math.random()*18;
    el.style.left = (Math.random()*100)+'%';
    el.style.fontSize = size+'px';
    el.style.color = colors[i % colors.length];
    el.style.opacity = String(0.12 + Math.random()*0.18);
    el.style.animationDuration = (14 + Math.random()*22)+'s';
    el.style.animationDelay = (-Math.random()*30)+'s';
    layer.appendChild(el);
  }
}

(function init(){
  initFloatingSymbols();
  const restored = loadState();
  if(restored && state.started && !state.submitted){
    const target = (state.currentScreen === 'landing') ? 'instructions' : state.currentScreen;
    if(target === 'instructions' && !state.ui.introRound) state.ui.introRound = 1;
    showScreen(target);
    renderCurrentScreen();
    startTimer();
  } else if(restored && state.submitted){
    showScreen('already-done');
    renderAlreadyDone();
  } else {
    state = freshState();
    showScreen('landing');
  }
})();
