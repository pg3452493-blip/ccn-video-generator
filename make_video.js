const puppeteer = require('puppeteer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

// 🚀 DYNAMIC SHEET DATA (FROM ENV / WORKFLOW INPUTS)
const sheetData = {
    playerName: process.env.PLAYER_NAME || 'SHAI HOPE',
    team1: process.env.TEAM_1 || 'INDIA',
    team2: process.env.TEAM_2 || 'AUSTRALIA',
    nextScore: process.env.NEXT_SCORE || '15~ RUNS',
    score1: process.env.SCORE_1 || '38',
    score2: process.env.SCORE_2 || '15',
    score3: process.env.SCORE_3 || '04',
    score4: process.env.SCORE_4 || '45',
    imageUrl: process.env.IMAGE_URL || 'https://images.unsplash.com/photo-1593341646782-e0b495cff86d?w=500'
};

console.log("📊 LOADED SHEET DATA:", JSON.stringify(sheetData, null, 2));

// 🔥 VIRAL TITLE & HASHTAG GENERATOR
function getShortCode(team) {
    const t = (team || '').toUpperCase().trim();
    const map = {
        'INDIA': 'IND',
        'AUSTRALIA': 'AUS',
        'SOUTH AFRICA': 'SA',
        'BANGLADESH': 'BAN',
        'PAKISTAN': 'PAK',
        'NEW ZEALAND': 'NZ',
        'ENGLAND': 'ENG',
        'SRI LANKA': 'SL',
        'WEST INDIES': 'WI',
        'AFGHANISTAN': 'AFG',
        'IRELAND': 'IRE',
        'ZIMBABWE': 'ZIM'
    };
    if (map[t]) return map[t];
    return t.replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'TEAM';
}

function cleanHashtag(str) {
    return '#' + (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function generateViralMetadata(data) {
    const player = (data.playerName || 'Player').trim();
    const t1 = (data.team1 || 'Team 1').trim();
    const t2 = (data.team2 || 'Team 2').trim();
    const s1 = getShortCode(t1);
    const s2 = getShortCode(t2);
    const nextRun = (data.nextScore || '').trim();
    const patternSeq = [data.score4, data.score3, data.score2, data.score1].filter(Boolean).join(' -> ');

    const runSeed = Number(process.env.GITHUB_RUN_NUMBER) || Math.floor(Date.now() / 1000);

    const titleTemplates = [
        `${player} Next Score Pattern! ${s1} vs ${s2} | CCN Logic`,
        `${s1} vs ${s2}: ${player} Ka Agla Score Kya Hoga?`,
        `${player} Score Pattern Revealed! ${t1} vs ${t2}`,
        `Kya ${player} ${nextRun} Marega? ${s1} vs ${s2} Pattern`
    ];

    const rawTitle = titleTemplates[runSeed % titleTemplates.length];
    const title = rawTitle.length > 98 ? rawTitle.slice(0, 95).trim() + '...' : rawTitle;

    const tagsArray = [
        '#shorts',
        '#cricket',
        '#cricketshorts',
        cleanHashtag(`${t1}vs${t2}`),
        '#ccnlogic'
    ].filter((v, i, arr) => v.length > 1 && arr.indexOf(v) === i);

    const hashtags = tagsArray.join(' ');

    const description = [
        `${player} (${t1} vs ${t2}) score pattern & projection breakdown.`,
        patternSeq ? `Recent Pattern: ${patternSeq}` : '',
        nextRun ? `Projection Focus: ${nextRun}` : '',
        '',
        hashtags
    ].filter(Boolean).join('\n');

    return { title, description, hashtags, tagsArray };
}

const viralMeta = generateViralMetadata(sheetData);
console.log("🔥 GENERATED VIRAL TITLE:", viralMeta.title);
console.log("🏷️ GENERATED HASHTAGS:", viralMeta.hashtags);

// 🏳️ AUTOMATIC TEAM FLAG STYLE HELPER
function getTeamFlagStyle(teamName) {
    const t = (teamName || '').toUpperCase().trim();

    if (t.includes('INDIA') || t === 'IND') {
        return 'background: linear-gradient(to bottom, #FF9933 0%, #FF9933 33%, #FFFFFF 33%, #FFFFFF 66%, #138808 66%, #138808 100%); color: #000080; border-color: #fff; text-shadow: 0 0 6px rgba(255,255,255,0.9);';
    }
    if (t.includes('AUSTRALIA') || t === 'AUS') {
        return 'background: linear-gradient(135deg, #00008B 0%, #001f5c 65%, #FFD700 100%); color: #FFD700; border-color: #FFD700; text-shadow: 2px 2px 4px #000;';
    }
    if (t.includes('SOUTH AFRICA') || t === 'SA' || t === 'RSA') {
        return 'background: linear-gradient(to bottom, #E03C31 0%, #E03C31 30%, #007749 30%, #007749 70%, #001489 70%, #001489 100%); color: #FFB81C; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('BANGLADESH') || t === 'BAN' || t === 'BD') {
        return 'background: radial-gradient(circle, #F42A41 34%, #006A4E 36%, #006A4E 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('PAKISTAN') || t === 'PAK') {
        return 'background: linear-gradient(to right, #FFFFFF 0%, #FFFFFF 25%, #01411C 25%, #01411C 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('NEW ZEALAND') || t === 'NZ') {
        return 'background: linear-gradient(135deg, #00247D 0%, #000000 75%, #CC142B 100%); color: #FFFFFF; border-color: #CC142B; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('ENGLAND') || t === 'ENG') {
        return 'background: linear-gradient(to right, #FFF 40%, #C8102E 40%, #C8102E 60%, #FFF 60%), linear-gradient(to bottom, #FFF 40%, #C8102E 40%, #C8102E 60%, #FFF 60%); background-blend-mode: multiply; color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 6px #000;';
    }
    if (t.includes('SRI LANKA') || t === 'SL') {
        return 'background: linear-gradient(to right, #00534E 0%, #00534E 16%, #EB7400 16%, #EB7400 32%, #8D153A 32%, #8D153A 100%); color: #FFBE29; border-color: #FFBE29; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('WEST INDIES') || t === 'WI') {
        return 'background: linear-gradient(135deg, #7B0041 0%, #4A0027 100%); color: #FFD700; border-color: #FFD700; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('AFGHANISTAN') || t === 'AFG') {
        return 'background: linear-gradient(to right, #000000 33%, #D32011 33%, #D32011 66%, #006A4E 66%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    }
    if (t.includes('IRELAND') || t === 'IRE') {
        return 'background: linear-gradient(to right, #169B62 33%, #FFFFFF 33%, #FFFFFF 66%, #FF883E 66%); color: #111111; border-color: #fff; text-shadow: 0 0 6px rgba(255,255,255,0.9);';
    }
    if (t.includes('ZIMBABWE') || t === 'ZIM') {
        return 'background: linear-gradient(to bottom, #009739 14%, #FFD200 14%, #FFD200 28%, #EF3340 28%, #EF3340 72%, #FFD200 72%, #FFD200 86%, #009739 86%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    }

    return 'background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
}

const flag1Style = getTeamFlagStyle(sheetData.team1);
const flag2Style = getTeamFlagStyle(sheetData.team2);

// 🚀 SMART LOGO FINDER
let logoBase64 = '';
try {
    const files = fs.readdirSync(__dirname);
    const targetFile = files.find(f => f.toLowerCase().includes('logo'));
    if (targetFile) {
        const logoPath = path.join(__dirname, targetFile);
        const logoData = fs.readFileSync(logoPath);
        logoBase64 = `data:image/jpeg;base64,${logoData.toString('base64')}`;
        console.log(`✅ SUCCESS: '${targetFile}' mil gayi aur code mein load ho gayi!`);
    } else {
        console.error("❌ ALERT: Folder mein koi 'logo' wali file nahi mili!");
    }
} catch (err) {
    console.error("❌ Error reading logo:", err);
}

// 🎵 SIRF TUMHARE UPLOADED SONGS (01.mp3 - 16.mp3) KA ROTATION
function getRotatingSong() {
    const allowedExts = ['.mp3', '.wav', '.m4a', '.aac', '.ogg'];
    const searchDirs = [
        path.join(__dirname, 'songs'),
        path.join(__dirname, 'audio'),
        path.join(__dirname, 'music'),
        __dirname
    ];

    let allSongs = [];

    for (const dir of searchDirs) {
        if (!fs.existsSync(dir)) continue;
        const files = fs.readdirSync(dir)
            .filter(f => {
                const ext = path.extname(f).toLowerCase();
                return allowedExts.includes(ext);
            })
            .sort()
            .map(f => path.join(dir, f));

        if (files.length > 0) {
            allSongs = files;
            break;
        }
    }

    if (allSongs.length === 0) {
        console.warn("⚠️ WARNING: Koi song file nahi mili! Video bina audio ke banegi.");
        return null;
    }

    const useRandom = (process.env.RANDOM_SONG || '').toLowerCase() === 'true';
    let selectedIndex = 0;

    if (useRandom) {
        selectedIndex = Math.floor(Math.random() * allSongs.length);
    } else {
        const runSeed = Number(process.env.GITHUB_RUN_NUMBER) || Math.floor(Date.now() / 1000);
        selectedIndex = runSeed % allSongs.length;
    }

    const chosenSong = allSongs[selectedIndex];
    console.log(`🎶 SONG ROTATION [${selectedIndex + 1}/${allSongs.length}]: '${path.basename(chosenSong)}' select hua!`);
    return chosenSong;
}

const chosenSongPath = getRotatingSong();

// 🚀 TERA FINAL HTML ENGINE (DYNAMIC DATA + 12s TIMELINE) 🚀
const myHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=1080, height=1920, initial-scale=1.0">
    <title>12-Second Masterpiece Reel</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; background-color: #000; overflow: hidden; display: block; width: 1080px; height: 1920px; }
        .video-container { width: 1080px; height: 1920px; background-color: #000; font-family: 'Impact', sans-serif; position: absolute; top: 0; left: 0; overflow: hidden; margin: 0; box-shadow: none; border: none; }
        
        .header-top { position: absolute; top: 60px; width: 100%; display: flex; justify-content: center; align-items: center; gap: 30px; z-index: 20; animation: headerDrop 12s linear forwards; }
        .flag { min-width: 180px; padding: 0 24px; height: 110px; border-radius: 8px; border: 3px solid #fff; display: flex; justify-content: center; align-items: center; font-size: 40px; font-weight: bold; letter-spacing: 1px; white-space: nowrap; color: white; box-shadow: 0 0 15px rgba(255,255,255,0.3); animation: floatFlag 3s ease-in-out infinite; }
        .vs-text { font-size: 75px; font-style: italic; font-weight: bold; background: linear-gradient(to bottom, #FFDF00, #D4AF37); -webkit-background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0px 5px 5px rgba(0,0,0,0.8)) drop-shadow(0px 0px 15px rgba(255,215,0,0.6)); animation: pulseVS 1.5s ease-in-out infinite alternate; margin: 0 20px; }
        
        .footer { position: absolute; bottom: 40px; width: 100%; display: flex; justify-content: space-around; align-items: center; z-index: 20; }
        
        .socials { display: flex; gap: 30px; }
        .icon { width: 70px; height: 70px; background: white; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 40px; opacity: 0; animation: flyInIcons 1.5s ease-out forwards; }
        .icon.fb { animation-delay: 0.2s; color: #1877F2; } 
        .icon.wa { animation-delay: 0.4s; color: #25D366; font-size: 45px; } 
        .icon.yt { animation-delay: 0.6s; color: #FF0000; } 
        .icon.ig { animation-delay: 0.8s; color: #E4405F; font-size: 45px; }
        
        .logo-container { display: flex; align-items: center; gap: 15px; }
        .logo-img { width: 110px; height: 110px; object-fit: contain; border-radius: 50%; border: 4px solid gold; background: #000; }
        .logo { background: #111; color: gold; border: 4px solid gold; border-radius: 15px; padding: 15px 30px; font-size: 40px; white-space: nowrap; }
        
        .scene-1 { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10; animation: scene1Visibility 12s linear forwards; }
        .s1-bg { position: absolute; width: 100%; height: 100%; object-fit: cover; opacity: 0.5; background: linear-gradient(to bottom, #1a1a1a, #000); z-index: 0; }
        .player-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; animation: s1ImageAnim 12s linear forwards; z-index: 1; overflow: hidden; }
        .s1-text { position: absolute; top: 250px; font-size: 80px; color: #fff; writing-mode: vertical-rl; text-shadow: 2px 2px 0px #000, 0 0 20px red; letter-spacing: 14px; text-transform: uppercase; z-index: 3; }
        .s1-text.left { left: 40px; animation: s1LeftText 12s linear forwards; }
        .s1-text.right { right: 40px; animation: s1RightText 12s linear forwards; }
        .question-box {
            position: absolute;
            top: 980px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.82);
            border: 3px solid #FFD700;
            border-radius: 22px;
            padding: 18px 42px;
            color: #FFFFFF;
            font-size: 76px;
            font-weight: bold;
            letter-spacing: 2px;
            text-shadow: 0 4px 12px rgba(0, 0, 0, 0.95);
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.8);
            white-space: nowrap;
            animation: s1QuestionBox 12s linear forwards;
            z-index: 4;
        }
        .question-box .highlight-word {
            color: #FFD700;
        }
        
        .scene-2 { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 5; opacity: 0; animation: scene2Visibility 12s linear forwards; }
        .s2-bg { position: absolute; width: 100%; height: 100%; object-fit: cover; opacity: 0.6; background: #002200; }
        .s2-text { position: absolute; top: 250px; font-size: 65px; color: #00ff00; writing-mode: vertical-rl; letter-spacing: 14px; text-transform: lowercase; text-shadow: 2px 2px 5px #000; }
        .s2-text.left { left: 40px; animation: s2LeftText 12s linear forwards; }
        .s2-text.right { right: 40px; animation: s2RightText 12s linear forwards; }
        
        .next-score-box { position: absolute; top: 230px; left: 50%; transform: translateX(-50%); width: 600px; background: rgba(0, 0, 0, 0.8); border: 5px solid #00ff00; text-align: center; padding: 15px; opacity: 0; animation: s2BoxAnim 12s linear forwards; z-index: 3; }
        .next-score-box h2 { color: #00ff00; font-size: 50px; letter-spacing: 5px; margin-bottom: 5px; }
        .next-score-box .runs { color: #fff; font-size: 70px; text-shadow: 0 0 10px #fff; }
        
        .score-pattern { position: absolute; top: 600px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 5px; z-index: 2; }
        .pattern-title { position: absolute; top: 1400px; left: 50%; transform: translateX(-50%); color: white; font-size: 55px; letter-spacing: 15px; opacity: 0; animation: s2TitleAnim 12s linear forwards; z-index: 2; }
        
        .score-item { display: flex; flex-direction: column; align-items: center; opacity: 0; }
        .arrow { color: #00ff00; font-size: 60px; font-family: Arial, sans-serif; }
        .num { color: white; font-size: 65px; font-weight: bold; }
        
        .item1 { animation: s2Item1 12s linear forwards; } 
        .item2 { animation: s2Item2 12s linear forwards; } 
        .item3 { animation: s2Item3 12s linear forwards; } 
        .item4 { animation: s2Item4 12s linear forwards; } 
        
        @keyframes pulseVS { 0% { transform: scale(1); filter: drop-shadow(0px 5px 5px rgba(0,0,0,0.8)) drop-shadow(0px 0px 10px rgba(255,215,0,0.4)); } 100% { transform: scale(1.15); filter: drop-shadow(0px 5px 5px rgba(0,0,0,0.8)) drop-shadow(0px 0px 30px rgba(255,215,0,1)); } }
        @keyframes floatFlag { 0%, 100% { transform: translateY(0) scale(1); box-shadow: 0 0 15px rgba(255,255,255,0.3); } 50% { transform: translateY(-15px) scale(1.05); box-shadow: 0 15px 30px rgba(255,255,255,0.7); } }
        
        @keyframes scene1Visibility { 0%, 41.6% { opacity: 1; visibility: visible; } 42%, 100% { opacity: 0; visibility: hidden; } }
        @keyframes scene2Visibility { 0%, 41.6% { opacity: 0; visibility: hidden; } 42%, 100% { opacity: 1; visibility: visible; } }
        @keyframes headerDrop { 0% { transform: translateY(-150px); opacity: 0; } 8%, 100% { transform: translateY(0); opacity: 1; } }
        
        @keyframes s1ImageAnim { 0% { transform: scale(1.15); opacity: 0; } 10% { transform: scale(1); opacity: 1; } 41.6% { transform: scale(1.08); opacity: 1; } 42%, 100% { opacity: 0; transform: scale(1.08); } }
        @keyframes s1LeftText { 0% { transform: translateX(-200px); opacity: 0; } 8% { transform: translateX(20px); opacity: 1; } 12%, 41.6% { transform: translateX(0); opacity: 1; } 42%, 100% { opacity: 0; } }
        @keyframes s1RightText { 0% { transform: translateX(200px); opacity: 0; } 8% { transform: translateX(-20px); opacity: 1; } 12%, 41.6% { transform: translateX(0); opacity: 1; } 42%, 100% { opacity: 0; } }
        @keyframes s1QuestionBox { 0% { transform: translateX(-50%) scale(0.3); opacity: 0; } 10% { transform: translateX(-50%) scale(1.08); opacity: 1; } 12%, 41.6% { transform: translateX(-50%) scale(1); opacity: 1; } 42%, 100% { opacity: 0; transform: translateX(-50%) scale(1); } }

        @keyframes s2LeftText { 0%, 41.6% { transform: translateX(-150px); opacity: 0; } 45%, 100% { transform: translateX(0); opacity: 1; } }
        @keyframes s2RightText { 0%, 41.6% { transform: translateX(150px); opacity: 0; } 45%, 100% { transform: translateX(0); opacity: 1; } }
        
        @keyframes s2Item1 { 0%, 45% { opacity: 0; transform: translateY(50px); } 48%, 100% { opacity: 1; transform: translateY(0); } } 
        @keyframes s2Item2 { 0%, 48% { opacity: 0; transform: translateY(50px); } 51%, 100% { opacity: 1; transform: translateY(0); } } 
        @keyframes s2Item3 { 0%, 51% { opacity: 0; transform: translateY(50px); } 54%, 100% { opacity: 1; transform: translateY(0); } } 
        @keyframes s2Item4 { 0%, 54% { opacity: 0; transform: translateY(50px); } 57%, 100% { opacity: 1; transform: translateY(0); } } 

        @keyframes s2BoxAnim { 0%, 57% { transform: translateX(-50%) scale(0.5); opacity: 0; } 60% { transform: translateX(-50%) scale(1.05); opacity: 1; } 62%, 100% { transform: translateX(-50%) scale(1); opacity: 1; } }
        
        @keyframes s2TitleAnim { 0%, 42% { opacity: 0; letter-spacing: 50px; } 48%, 100% { opacity: 1; letter-spacing: 15px; } }

        @keyframes flyInIcons {
            0% { transform: translateX(-350px) translateY(150px) rotate(-360deg) scale(0.1); opacity: 0; }
            70% { transform: translateX(15px) translateY(-10px) rotate(15deg) scale(1.1); opacity: 1; }
            100% { transform: translateX(0) translateY(0) rotate(0deg) scale(1); opacity: 1; }
        }
    </style>
</head>
<body>
    <div class="video-container">
        <div class="header-top">
            <div class="flag" id="flag1" style="${flag1Style}">${sheetData.team1}</div>
            <div class="vs-text">V/S</div>
            <div class="flag" id="flag2" style="${flag2Style}">${sheetData.team2}</div>
        </div>
        
        <div class="footer">
            <div class="socials">
                <div class="icon fb"><i class="fab fa-facebook-f"></i></div>
                <div class="icon wa"><i class="fab fa-whatsapp"></i></div>
                <div class="icon yt"><i class="fab fa-youtube"></i></div>
                <div class="icon ig"><i class="fab fa-instagram"></i></div>
            </div>
            
            <div class="logo-container">
                <img src="${logoBase64}" class="logo-img" alt="CCN LOGO">
                <div class="logo">CCN LOGIC</div>
            </div>
        </div>

        <div class="scene-1">
            <div class="s1-bg"></div>
            <div class="player-img">
                <img id="bg-img" src="${sheetData.imageUrl}" style="width: 100%; height: 100%; object-fit: cover; object-position: top; transform: translateY(100px) scale(0.9); filter: brightness(0.65);">
            </div>
            <div class="s1-text left" id="p-name1">${sheetData.playerName}</div>
            <div class="s1-text right" id="p-name2">${sheetData.playerName}</div>
            <div class="question-box">Agla score <span class="highlight-word">kya hoga?</span></div>
        </div>

        <div class="scene-2">
            <div class="s2-bg"></div>
            <div class="s2-text left" id="p-name3">${sheetData.playerName}</div>
            <div class="s2-text right" id="p-name4">${sheetData.playerName}</div>
            
            <div class="next-score-box">
                <h2>NEXT SCORE</h2>
                <div class="runs" id="runs-txt">${sheetData.nextScore}</div>
            </div>

            <div class="score-pattern">
                <div class="score-item item4"><div class="arrow">&#9650;</div><div class="num" id="pat4">${sheetData.score4}</div></div>
                <div class="score-item item3"><div class="arrow">&#9650;</div><div class="num" id="pat3">${sheetData.score3}</div></div>
                <div class="score-item item2"><div class="arrow">&#9650;</div><div class="num" id="pat2">${sheetData.score2}</div></div>
                <div class="score-item item1"><div class="arrow">&#9650;</div><div class="num" id="pat1">${sheetData.score1}</div></div>
            </div>
            <div class="pattern-title">P A T T E R N</div>
        </div>
    </div>
</body>
</html>
`;

async function startRendering() {
    const fps = 30;
    const duration = 12; // Exact 12 seconds
    const totalFrames = fps * duration; // 360 frames
    const frameDir = path.join(__dirname, 'frames');

    if (fs.existsSync(frameDir)) {
        fs.rmSync(frameDir, { recursive: true, force: true });
    }
    fs.mkdirSync(frameDir);

    console.log("🚀 Browser launch ho raha hai...");
    const browser = await puppeteer.launch({
        executablePath: puppeteer.executablePath(),
        headless: true,
        defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--window-size=1080,1920'
        ]
    });

    const page = await browser.newPage();
    await page.setContent(myHtml, { waitUntil: 'networkidle0', timeout: 90000 });

    // Web Animations API se har frame par exact timeline seek karna
    await page.evaluate(() => {
        window.__seekToTime = (timeSec) => {
            const timeMs = timeSec * 1000;
            const elements = document.querySelectorAll('*');
            for (const el of elements) {
                const anims = el.getAnimations ? el.getAnimations() : [];
                for (const anim of anims) {
                    anim.pause();
                    const timing = anim.effect ? anim.effect.getTiming() : {};
                    const delay = timing.delay || 0;
                    const duration = timing.duration || 0;
                    const iterations = timing.iterations || 1;
                    const totalActiveDuration = duration * (Number.isFinite(iterations) ? iterations : 1);

                    if (!Number.isFinite(iterations) && duration > 0) {
                        const localTime = ((timeMs - delay) % duration + duration) % duration;
                        anim.currentTime = localTime;
                    } else if (totalActiveDuration > 0) {
                        const clampedTime = Math.max(0, Math.min(timeMs - delay, totalActiveDuration));
                        anim.currentTime = clampedTime;
                    } else {
                        anim.currentTime = Math.max(0, timeMs - delay);
                    }
                }
            }
        };
    });

    console.log(`📸 Exact ${totalFrames} frames (12s @ ${fps}fps) render ho rahe hain...`);

    for (let i = 0; i < totalFrames; i++) {
        const currentTimeSec = i / fps;

        await page.evaluate((t) => {
            window.__seekToTime(t);
        }, currentTimeSec);

        const framePath = path.join(frameDir, `frame_${String(i).padStart(4, '0')}.jpg`);
        await page.screenshot({ path: framePath, type: 'jpeg', quality: 98 });
    }

    await browser.close();
    console.log("✅ Saare 360 frames capture ho gaye! Ab FFmpeg video + song merge kar raha hai...");

    const fileName = `ccn_logic_final_${Date.now()}.mp4`;
    const ffmpegCommand = ffmpeg().input(path.join(frameDir, 'frame_%04d.jpg')).inputFPS(fps);

    const outputOpts = [
        '-c:v libx264',
        '-preset medium',
        '-crf 17',
        '-vf unsharp=3:3:0.4:3:3:0.0',
        '-pix_fmt yuv420p',
        '-r 30',
        '-t 12'
    ];

    if (chosenSongPath) {
        ffmpegCommand
            .input(chosenSongPath)
            .outputOptions([
                ...outputOpts,
                '-c:a aac',
                '-b:a 192k',
                '-af afade=t=out:st=10.5:d=1.5',
                '-shortest'
            ]);
    } else {
        ffmpegCommand.outputOptions(outputOpts);
    }

    ffmpegCommand
        .save(fileName)
        .on('end', () => {
            console.log(`🎉 SUCCESS! Video + Song ready ho gayi: ${fileName}`);
            fs.rmSync(frameDir, { recursive: true, force: true });
            process.exit(0);
        })
        .on('error', (err) => {
            console.error("❌ FFmpeg Error:", err);
            process.exit(1);
        });
}

startRendering();
