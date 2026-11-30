const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

function getShortCode(team) {
  const t = (team || '').toUpperCase().trim();
  const map = {
    INDIA: 'IND',
    AUSTRALIA: 'AUS',
    'SOUTH AFRICA': 'SA',
    BANGLADESH: 'BAN',
    PAKISTAN: 'PAK',
    'NEW ZEALAND': 'NZ',
    ENGLAND: 'ENG',
    'SRI LANKA': 'SL',
    'WEST INDIES': 'WI',
    AFGHANISTAN: 'AFG',
    IRELAND: 'IRE',
    ZIMBABWE: 'ZIM',
  };
  if (map[t]) return map[t];
  return t.replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'TEAM';
}

function cleanTagText(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function generateViralMetadata() {
  const player = (process.env.PLAYER_NAME || 'Cricket').trim();
  const t1 = (process.env.TEAM_1 || '').trim();
  const t2 = (process.env.TEAM_2 || '').trim();
  const nextRun = (process.env.NEXT_SCORE || '').trim();

  const s1 = t1 ? getShortCode(t1) : '';
  const s2 = t2 ? getShortCode(t2) : '';
  const vsShort = s1 && s2 ? `${s1} vs ${s2}` : [s1, s2].filter(Boolean).join(' ');
  const vsFull = t1 && t2 ? `${t1} vs ${t2}` : [t1, t2].filter(Boolean).join(' ');

  const patternSeq = [
    process.env.SCORE_4,
    process.env.SCORE_3,
    process.env.SCORE_2,
    process.env.SCORE_1,
  ]
    .map((v) => (v || '').trim())
    .filter(Boolean)
    .join(' -> ');

  const runSeed =
    Number(process.env.GITHUB_RUN_NUMBER) || Math.floor(Date.now() / 1000);

  const titleTemplates = [
    `${player} Next Score Pattern! ${vsShort || vsFull} | CCN Logic #Shorts`,
    `${vsShort || vsFull ? `${vsShort || vsFull}: ` : ''}${player} Ka Agla Score Kya Hoga? #Shorts`,
    `${player} Score Pattern Revealed! ${vsFull || vsShort} #Shorts`,
    nextRun
      ? `Kya ${player} ${nextRun} Marega? ${vsShort || vsFull} Pattern #Shorts`
      : `${player} Next Score Logic! ${vsShort || vsFull} #Shorts`,
  ];

  const rawTitle = titleTemplates[runSeed % titleTemplates.length].replace(/\s+/g, ' ').trim();
  const title =
    rawTitle.length > 98 ? rawTitle.slice(0, 95).trim() + '...' : rawTitle;

  const hashtagList = [
    '#shorts',
    '#cricket',
    '#cricketshorts',
    t1 && t2 ? `#${cleanTagText(`${t1}vs${t2}`)}` : '',
    '#ccnlogic',
  ].filter((tag, idx, arr) => tag.length > 1 && arr.indexOf(tag) === idx);

  const hashtags = hashtagList.join(' ');

  const description = [
    `${player}${vsFull ? ` (${vsFull})` : ''} score pattern & projection breakdown.`,
    patternSeq ? `Recent Pattern: ${patternSeq}` : '',
    nextRun ? `Projection Focus: ${nextRun}` : '',
    '',
    hashtags,
  ]
    .filter(Boolean)
    .join('\n');

  const apiTags = [
    'shorts',
    'cricket',
    'cricket shorts',
    'ccn logic',
    player,
    t1,
    t2,
    t1 && t2 ? `${t1} vs ${t2}` : '',
  ]
    .map((t) => (t || '').trim())
    .filter((t, idx, arr) => t.length > 0 && arr.indexOf(t) === idx)
    .slice(0, 15);

  return { title, description, tags: apiTags, hashtags };
}

async function uploadShort() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.YT_CLIENT_ID,
    process.env.YT_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    refresh_token: process.env.YT_REFRESH_TOKEN,
  });

  const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

  const mp4File = fs.readdirSync(__dirname).find((f) => f.endsWith('.mp4'));
  if (!mp4File) {
    console.error('❌ Koi MP4 video nahi mili!');
    process.exit(1);
  }

  const meta = generateViralMetadata();
  console.log('🔥 UPLOAD TITLE:', meta.title);
  console.log('🏷️ UPLOAD HASHTAGS:', meta.hashtags);

  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title: meta.title,
        description: meta.description,
        tags: meta.tags,
        categoryId: '17',
      },
      status: {
        privacyStatus: 'unlisted', // baad mein khud sound laga kar public kar sakta hai
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: fs.createReadStream(path.join(__dirname, mp4File)),
    },
  });

  console.log('✅ YouTube par upload ho gaya! Video ID:', res.data.id);
}

uploadShort();
