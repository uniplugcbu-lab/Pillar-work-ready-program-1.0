const QUIZ_TITLE = 'Pillar HR Work-Ready Programme 1.0 Assessment';
const QUESTIONS = [
  {q:"Which combination best describes an employable candidate?",o:["Only having a degree","Relevant knowledge, skills, attitude and the ability to contribute","Knowing many people in the industry","Having worked for one company only"],a:1},
  {q:"What is the main purpose of a CV?",o:["To tell your entire life story","To guarantee employment","To present relevant qualifications, skills and experience clearly","To replace the interview"],a:2},
  {q:"Which CV practice is most effective?",o:["Use clear sections and information relevant to the role","Use the same long CV for every vacancy","Include information you cannot verify","Use complicated language to impress recruiters"],a:0},
  {q:"Before submitting a job application, what should you do?",o:["Send it without reading the advert","Follow the application instructions and check your documents","Attach every certificate you own regardless of relevance","Wait until the closing date has passed"],a:1},
  {q:"What is the main purpose of recruitment?",o:["To discipline current employees","To attract a pool of suitable candidates for a vacancy","To promote every applicant","To avoid assessing candidates"],a:1},
  {q:"What is the purpose of selection?",o:["To choose the candidate who best meets the job requirements","To select the first person who applies","To choose only candidates with the longest CVs","To guarantee that every applicant is interviewed"],a:0},
  {q:"What is a useful step before attending an interview?",o:["Memorise answers without understanding them","Research the organisation and understand the role","Avoid preparing questions","Arrive exactly when the interview is scheduled to end"],a:1},
  {q:"When answering an interview question about a past challenge, which approach is strongest?",o:["Blame other people","Give an unrelated story","Explain the situation, your task, action and result","Say that you have never faced a challenge"],a:2},
  {q:"Which is a common job-seeking mistake?",o:["Proofreading an application","Tailoring a CV to a vacancy","Exaggerating qualifications or experience","Following the stated submission method"],a:2},
  {q:"Which message demonstrates professional communication?",o:["A clear, respectful message that gives the necessary information","A message written in anger and sent immediately","A vague message with no context","A message that uses insults to demand a response"],a:0},
  {q:"What does active listening involve?",o:["Interrupting to show confidence","Paying attention, clarifying when necessary and responding appropriately","Checking your phone while someone speaks","Planning your reply without hearing the speaker"],a:1},
  {q:"Which action best demonstrates workplace etiquette?",o:["Ignoring agreed working hours","Arriving prepared and respecting workplace procedures","Sharing colleagues' private information","Using company resources for any personal purpose"],a:1},
  {q:"You disagree with your supervisor's instruction. What is the most professional response?",o:["Argue publicly in front of colleagues","Ignore the instruction without explanation","Raise your concern respectfully and seek clarification","Spread complaints among colleagues"],a:2},
  {q:"Why are professional boundaries important?",o:["They prevent all workplace friendships","They help maintain respectful relationships, confidentiality and appropriate conduct","They mean employees should never communicate","They allow supervisors to ignore employees"],a:1},
  {q:"A team member is struggling to complete an agreed task. What should you do?",o:["Mock them in the group chat","Ignore the impact on the team","Offer appropriate support and communicate with the team when needed","Take credit for their work"],a:2},
  {q:"What contributes most to a positive professional image?",o:["Clothing alone","A consistent combination of appearance, conduct and communication","Speaking more loudly than everyone","Having expensive personal items"],a:1},
  {q:"Which statement best reflects professional confidence?",o:["I never need feedback","I can communicate my abilities honestly while remaining open to learning","I should dominate every discussion","I should hide every mistake"],a:1},
  {q:"How should you approach professional dressing?",o:["Dress without considering the workplace","Choose clothing appropriate to the role, organisation and occasion","Assume appearance never matters","Copy whatever another employee wears"],a:1},
  {q:"Which behaviour best meets common employer expectations?",o:["Reliability, accountability and willingness to learn","Avoiding responsibility when work is difficult","Waiting to be reminded about every task","Ignoring feedback"],a:0},
  {q:"A graduate joins a workplace where deadlines, teamwork and feedback are central. What is the best way to transition from campus to work?",o:["Continue working only when personally motivated","Resist feedback because academic success is enough","Adapt to workplace expectations, manage time, collaborate and learn from feedback","Avoid asking questions even when instructions are unclear"],a:2}
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(QUIZ_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('RESULTS_SPREADSHEET_ID');
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('Pillar HR Work-Ready Programme – Quiz Results');
    props.setProperty('RESULTS_SPREADSHEET_ID', ss.getId());
  }
  let responses = ss.getSheetByName('Responses') || ss.insertSheet('Responses');
  responses.clear();
  responses.appendRow(['Submitted At','Full Name','Score','Percentage','Result']);
  responses.setFrozenRows(1);
  responses.getRange(1,1,1,5).setFontWeight('bold').setBackground('#a61936').setFontColor('#ffffff');
  let board = ss.getSheetByName('Leaderboard') || ss.insertSheet('Leaderboard');
  board.clear();
  board.appendRow(['Position','Participant Name','Score','Percentage','Selection']);
  board.setFrozenRows(1);
  board.getRange(1,1,1,5).setFontWeight('bold').setBackground('#a61936').setFontColor('#ffffff');
  responses.autoResizeColumns(1,5);
  board.autoResizeColumns(1,5);
  return ss.getUrl();
}

function getQuestions() {
  return QUESTIONS.map((item, i) => ({id:i, question:item.q, options:item.o}));
}

function submitQuiz(payload) {
  if (!payload || typeof payload.name !== 'string' || payload.name.trim().length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (!Array.isArray(payload.answers) || payload.answers.length !== QUESTIONS.length) {
    throw new Error('Please answer all 20 questions before submitting.');
  }
  const answers = payload.answers.map(Number);
  if (answers.some((v, i) => !Number.isInteger(v) || v < 0 || v > 3)) {
    throw new Error('One or more answers are invalid. Please review the quiz.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const id = PropertiesService.getScriptProperties().getProperty('RESULTS_SPREADSHEET_ID');
    if (!id) throw new Error('The quiz has not been set up by the administrator yet.');
    const ss = SpreadsheetApp.openById(id);
    const responses = ss.getSheetByName('Responses');
    let score = 0;
    QUESTIONS.forEach((q, i) => { if (answers[i] === q.a) score++; });
    const pct = Math.round((score / QUESTIONS.length) * 100);
    const stamp = new Date();
    responses.appendRow([stamp, payload.name.trim().replace(/\s+/g,' '), score, pct, pct >= 85 ? 'Meets 85% threshold' : 'Below 85% threshold']);
    updateLeaderboard_(ss);
    return {
      score: score,
      total: QUESTIONS.length,
      percentage: pct,
      thresholdMet: pct >= 85,
      message: pct >= 85
        ? 'You have achieved the 85% qualifying threshold. Final winner selection is based on the top two qualifying scores.'
        : 'You have not reached the 85% qualifying threshold. Thank you for participating.'
    };
  } finally {
    lock.releaseLock();
  }
}

function updateLeaderboard_(ss) {
  const responses = ss.getSheetByName('Responses');
  const board = ss.getSheetByName('Leaderboard');
  const last = responses.getLastRow();
  board.clear();
  board.appendRow(['Position','Participant Name','Score','Percentage','Selection']);
  board.setFrozenRows(1);
  board.getRange(1,1,1,5).setFontWeight('bold').setBackground('#a61936').setFontColor('#ffffff');
  if (last < 2) return;
  const rows = responses.getRange(2,1,last-1,5).getValues();
  rows.sort((a,b) => Number(b[3])-Number(a[3]) || new Date(a[0])-new Date(b[0]));
  let qualifyingCount = 0;
  const output = rows.map((r, i) => {
    let selection = 'Not qualified';
    if (Number(r[3]) >= 85) {
      qualifyingCount++;
      selection = qualifyingCount <= 2 ? 'WINNER' : 'Qualified – reserve';
    }
    return [i+1, r[1], r[2] + '/20', Number(r[3]) + '%', selection];
  });
  board.getRange(2,1,output.length,5).setValues(output);
  board.autoResizeColumns(1,5);
  if (output.length) {
    const winnerRows = output.filter(r => r[4] === 'WINNER').length;
    if (winnerRows) {
      for (let i=0; i<output.length; i++) {
        if (output[i][4] === 'WINNER') board.getRange(i+2,1,1,5).setFontWeight('bold');
      }
    }
  }
}

function getAdminResults() {
  const id = PropertiesService.getScriptProperties().getProperty('RESULTS_SPREADSHEET_ID');
  if (!id) throw new Error('Run setup() first.');
  return SpreadsheetApp.openById(id).getUrl();
}
