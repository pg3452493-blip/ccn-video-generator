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

// 🔥 UNIVERSAL TEAM SHORT CODE GENERATOR (ALL INTERNATIONAL + ALL LEAGUES)
function getShortCode(team) {
    const t = (team || '').toUpperCase().trim();

    const map = {
        // 🌍 ALL INTERNATIONAL TEAMS
        'INDIA': 'IND', 'IND': 'IND',
        'AUSTRALIA': 'AUS', 'AUS': 'AUS',
        'SOUTH AFRICA': 'SA', 'SA': 'SA', 'RSA': 'SA',
        'PAKISTAN': 'PAK', 'PAK': 'PAK',
        'ENGLAND': 'ENG', 'ENG': 'ENG',
        'NEW ZEALAND': 'NZ', 'NZ': 'NZ',
        'SRI LANKA': 'SL', 'SL': 'SL',
        'BANGLADESH': 'BAN', 'BAN': 'BAN', 'BD': 'BAN',
        'WEST INDIES': 'WI', 'WI': 'WI',
        'AFGHANISTAN': 'AFG', 'AFG': 'AFG',
        'IRELAND': 'IRE', 'IRE': 'IRE',
        'ZIMBABWE': 'ZIM', 'ZIM': 'ZIM',
        'NETHERLANDS': 'NED', 'NED': 'NED',
        'SCOTLAND': 'SCO', 'SCO': 'SCO',
        'NAMIBIA': 'NAM', 'NAM': 'NAM',
        'NEPAL': 'NEP', 'NEP': 'NEP',
        'UAE': 'UAE', 'UNITED ARAB EMIRATES': 'UAE',
        'USA': 'USA', 'UNITED STATES': 'USA',
        'CANADA': 'CAN', 'CAN': 'CAN',
        'OMAN': 'OMA', 'OMA': 'OMA',
        'KENYA': 'KEN', 'KEN': 'KEN',
        'UGANDA': 'UGA', 'UGA': 'UGA',
        'PAPUA NEW GUINEA': 'PNG', 'PNG': 'PNG',

        // 🏏 IPL & WPL
        'CHENNAI SUPER KINGS': 'CSK', 'CSK': 'CSK',
        'MUMBAI INDIANS': 'MI', 'MI': 'MI',
        'ROYAL CHALLENGERS BENGALURU': 'RCB', 'ROYAL CHALLENGERS BANGALORE': 'RCB', 'RCB': 'RCB',
        'KOLKATA KNIGHT RIDERS': 'KKR', 'KKR': 'KKR',
        'DELHI CAPITALS': 'DC', 'DC': 'DC',
        'RAJASTHAN ROYALS': 'RR', 'RR': 'RR',
        'SUNRISERS HYDERABAD': 'SRH', 'SRH': 'SRH',
        'PUNJAB KINGS': 'PBKS', 'PBKS': 'PBKS',
        'LUCKNOW SUPER GIANTS': 'LSG', 'LSG': 'LSG',
        'GUJARAT TITANS': 'GT', 'GT': 'GT',
        'DELHI CAPITALS WOMEN': 'DCW',
        'MUMBAI INDIANS WOMEN': 'MIW',
        'ROYAL CHALLENGERS BENGALURU WOMEN': 'RCBW', 'ROYAL CHALLENGERS BANGALORE WOMEN': 'RCBW',
        'UP WARRIORZ': 'UPW', 'UPW': 'UPW',
        'GUJARAT GIANTS': 'GG', 'GG': 'GG',

        // 🇦🇺 BBL & WBBL
        'MELBOURNE STARS': 'STA', 'MELBOURNE RENEGADES': 'REN',
        'SYDNEY SIXERS': 'SIX', 'SYDNEY THUNDER': 'THU',
        'PERTH SCORCHERS': 'SCO', 'HOBART HURRICANES': 'HUR',
        'ADELAIDE STRIKERS': 'STR', 'BRISBANE HEAT': 'HEA',

        // 🇵🇰 PSL
        'LAHORE QALANDARS': 'LAH', 'KARACHI KINGS': 'KAR',
        'ISLAMABAD UNITED': 'ISL', 'PESHAWAR ZALMI': 'PES',
        'MULTAN SULTANS': 'MUL', 'QUETTA GLADIATORS': 'QUE',

        // 🌴 CPL & WCPL
        'TRINBAGO KNIGHT RIDERS': 'TKR', 'BARBADOS ROYALS': 'BR',
        'GUYANA AMAZON WARRIORS': 'GAW', 'JAMAICA TALLAWAHS': 'JT',
        'SAINT LUCIA KINGS': 'SLK', 'ANTIGUA AND BARBUDA FALCONS': 'ABF',
        'ST KITTS AND NEVIS PATRIOTS': 'SNP',

        // 🇧🇩 BPL
        'COMILLA VICTORIANS': 'COV', 'FORTUNE BARISHAL': 'FBA',
        'RANGPUR RIDERS': 'RAN', 'DHAKA CAPITALS': 'DHA',
        'CHITTAGONG KINGS': 'CHK', 'KHULNA TIGERS': 'KHT', 'SYLHET STRIKERS': 'SYS',

        // 🇿🇦 SA20
        'JOBURG SUPER KINGS': 'JSK', 'MI CAPE TOWN': 'MICT',
        'PRETORIA CAPITALS': 'PC', 'PAARL ROYALS': 'PR',
        'SUNRISERS EASTERN CAPE': 'SEC', 'DURBAN SUPER GIANTS': 'DSG',

        // 🇦🇪 ILT20
        'DUBAI CAPITALS': 'DC', 'DESERT VIPERS': 'DV',
        'GULF GIANTS': 'GG', 'MI EMIRATES': 'MIE',
        'SHARJAH WARRIORS': 'SW', 'ABU DHABI KNIGHT RIDERS': 'ADKR',

        // 🏴󠁧󠁢󠁥󠁮󠁧󠁿 THE HUNDRED
        'BIRMINGHAM PHOENIX': 'BPH', 'LONDON SPIRIT': 'LNS',
        'MANCHESTER ORIGINALS': 'MNR', 'NORTHERN SUPERCHARGERS': 'NOS',
        'OVAL INVINCIBLES': 'OVI', 'SOUTHERN BRAVE': 'SOB',
        'TRENT ROCKETS': 'TRT', 'WELSH FIRE': 'WEF',

        // 🇺🇸 MLC
        'LOS ANGELES KNIGHT RIDERS': 'LAKR', 'MI NEW YORK': 'MINY',
        'SAN FRANCISCO UNICORNS': 'SFU', 'SEATTLE ORCAS': 'SEA',
        'TEXAS SUPER KINGS': 'TSK', 'WASHINGTON FREEDOM': 'WAF'
    };

    if (map[t]) return map[t];

    const cleanedWords = t
        .replace(/\b(WOMEN|WOMENS|MEN|MENS|XI|A|U19|SUPER|KINGS|INDIANS|ROYALS|CAPITALS|KNIGHT|RIDERS|CHALLENGERS|GIANTS|TITANS|WARRIORS|STARS|RENEGADES|SIXERS|THUNDER|SCORCHERS|HURRICANES|STRIKERS|HEAT|QALANDARS|ZALMI|SULTANS|GLADIATORS|TALLAWAHS|FALCONS|PATRIOTS|VICTORIANS|BARISHAL|TIGERS|VIPERS|PHOENIX|SPIRIT|ORIGINALS|SUPERCHARGERS|INVINCIBLES|BRAVE|ROCKETS|FIRE|UNICORNS|ORCAS|FREEDOM)\b/g, '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (cleanedWords.length >= 2) {
        return `${cleanedWords[0][0]}${cleanedWords[1][0]}`.toUpperCase();
    }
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

// 🏳️ UNIVERSAL TEAM FLAG + LEAGUE STYLE + WOMEN BADGE + OVERFLOW-SAFE HELPER
function buildTeamBadgeHtml(teamName, elementId) {
    const raw = (teamName || 'TEAM').trim();
    const t = raw.toUpperCase();
    const isWomen = /\b(WOMEN|WOMENS|W)\b/i.test(raw);
    const shortLabel = getShortCode(raw);

    let style = 'background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';

    // 🌍 International Teams
    if (t.includes('INDIA') || t === 'IND') {
        style = 'background: linear-gradient(to bottom, #FF9933 0%, #FF9933 33%, #FFFFFF 33%, #FFFFFF 66%, #138808 66%, #138808 100%); color: #000080; border-color: #fff; text-shadow: 0 0 6px rgba(255,255,255,0.9);';
    } else if (t.includes('AUSTRALIA') || t === 'AUS') {
        style = 'background: linear-gradient(135deg, #00008B 0%, #001f5c 65%, #FFD700 100%); color: #FFD700; border-color: #FFD700; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('SOUTH AFRICA') || t === 'SA' || t === 'RSA') {
        style = 'background: linear-gradient(to bottom, #E03C31 0%, #E03C31 30%, #007749 30%, #007749 70%, #001489 70%, #001489 100%); color: #FFB81C; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('BANGLADESH') || t === 'BAN' || t === 'BD') {
        style = 'background: radial-gradient(circle, #F42A41 34%, #006A4E 36%, #006A4E 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('PAKISTAN') || t === 'PAK') {
        style = 'background: linear-gradient(to right, #FFFFFF 0%, #FFFFFF 25%, #01411C 25%, #01411C 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('NEW ZEALAND') || t === 'NZ') {
        style = 'background: linear-gradient(135deg, #00247D 0%, #000000 75%, #CC142B 100%); color: #FFFFFF; border-color: #CC142B; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('ENGLAND') || t === 'ENG') {
        style = 'background: linear-gradient(to right, #FFF 40%, #C8102E 40%, #C8102E 60%, #FFF 60%), linear-gradient(to bottom, #FFF 40%, #C8102E 40%, #C8102E 60%, #FFF 60%); background-blend-mode: multiply; color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 6px #000;';
    } else if (t.includes('SRI LANKA') || t === 'SL') {
        style = 'background: linear-gradient(to right, #00534E 0%, #00534E 16%, #EB7400 16%, #EB7400 32%, #8D153A 32%, #8D153A 100%); color: #FFBE29; border-color: #FFBE29; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('WEST INDIES') || t === 'WI') {
        style = 'background: linear-gradient(135deg, #7B0041 0%, #4A0027 100%); color: #FFD700; border-color: #FFD700; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('AFGHANISTAN') || t === 'AFG') {
        style = 'background: linear-gradient(to right, #000000 33%, #D32011 33%, #D32011 66%, #006A4E 66%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('IRELAND') || t === 'IRE') {
        style = 'background: linear-gradient(to right, #169B62 33%, #FFFFFF 33%, #FFFFFF 66%, #FF883E 66%); color: #111111; border-color: #fff; text-shadow: 0 0 6px rgba(255,255,255,0.9);';
    } else if (t.includes('ZIMBABWE') || t === 'ZIM') {
        style = 'background: linear-gradient(to bottom, #009739 14%, #FFD200 14%, #FFD200 28%, #EF3340 28%, #EF3340 72%, #FFD200 72%, #FFD200 86%, #009739 86%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 5px #000;';
    } else if (t.includes('NETHERLANDS') || t === 'NED') {
        style = 'background: linear-gradient(to bottom, #AE1C28 33%, #FFFFFF 33%, #FFFFFF 66%, #21468B 66%); color: #FF6600; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('SCOTLAND') || t === 'SCO') {
        style = 'background: linear-gradient(135deg, #005EB8 0%, #003366 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('NAMIBIA') || t === 'NAM') {
        style = 'background: linear-gradient(135deg, #003580 0%, #D21034 50%, #009543 100%); color: #FFD700; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('NEPAL') || t === 'NEP') {
        style = 'background: linear-gradient(135deg, #DC143C 0%, #003893 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('UAE') || t.includes('EMIRATES')) {
        style = 'background: linear-gradient(to right, #FF0000 25%, #00732F 25%, #00732F 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t === 'USA' || t.includes('UNITED STATES')) {
        style = 'background: linear-gradient(135deg, #002868 0%, #BF0A30 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('CANADA') || t === 'CAN') {
        style = 'background: linear-gradient(to right, #FF0000 25%, #FFFFFF 25%, #FFFFFF 75%, #FF0000 75%); color: #FF0000; border-color: #fff; text-shadow: 0 0 5px #fff;';
    }

    // 🏏 League / Franchise Teams
    else if (t.includes('CHENNAI') || t === 'CSK') {
        style = 'background: linear-gradient(135deg, #F9CD05 0%, #E0A800 65%, #1D418C 100%); color: #0F234C; border-color: #FFD700; text-shadow: 0 0 4px rgba(255,255,255,0.7);';
    } else if (t.includes('MUMBAI') || t === 'MI') {
        style = 'background: linear-gradient(135deg, #004BA0 0%, #002855 70%, #D1AB3E 100%); color: #FFD700; border-color: #D1AB3E; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('BANGALORE') || t.includes('BENGALURU') || t === 'RCB') {
        style = 'background: linear-gradient(135deg, #EC1C24 0%, #1C1C1C 75%, #D4AF37 100%); color: #FFD700; border-color: #FFD700; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('KOLKATA') || t === 'KKR') {
        style = 'background: linear-gradient(135deg, #3A225D 0%, #1F1135 70%, #B3995D 100%); color: #F2D680; border-color: #F2D680; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('DELHI') || t === 'DC') {
        style = 'background: linear-gradient(135deg, #00008B 0%, #17449E 55%, #EF1B23 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('RAJASTHAN') || t === 'RR') {
        style = 'background: linear-gradient(135deg, #EA1A85 0%, #254AA5 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('HYDERABAD') || t === 'SRH') {
        style = 'background: linear-gradient(135deg, #FF822A 0%, #B83A00 75%, #000000 100%); color: #FFFFFF; border-color: #FF822A; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('PUNJAB') || t === 'PBKS') {
        style = 'background: linear-gradient(135deg, #ED1B24 0%, #9E0B12 75%, #DDC576 100%); color: #FFFFFF; border-color: #DDC576; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('LUCKNOW') || t === 'LSG') {
        style = 'background: linear-gradient(135deg, #0057E7 0%, #002D72 70%, #F7941D 100%); color: #FFFFFF; border-color: #F7941D; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('GUJARAT') || t === 'GT') {
        style = 'background: linear-gradient(135deg, #1B2133 0%, #0E1324 65%, #D4AF37 100%); color: #E8C568; border-color: #E8C568; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('LAHORE') || t === 'LAH') {
        style = 'background: linear-gradient(135deg, #00A651 0%, #005A2B 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('KARACHI') || t === 'KAR') {
        style = 'background: linear-gradient(135deg, #0066B2 0%, #002B5C 100%); color: #FFD700; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('ISLAMABAD') || t === 'ISL') {
        style = 'background: linear-gradient(135deg, #E31837 0%, #8B0000 100%); color: #FFD700; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('PESHAWAR') || t === 'PES') {
        style = 'background: linear-gradient(135deg, #FFC20E 0%, #111111 100%); color: #FFFFFF; border-color: #FFC20E; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('MULTAN') || t === 'MUL') {
        style = 'background: linear-gradient(135deg, #007A78 0%, #003B3A 100%); color: #FFD700; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('QUETTA') || t === 'QUE') {
        style = 'background: linear-gradient(135deg, #6A1B9A 0%, #311B92 100%); color: #FFD700; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('TRINBAGO') || t === 'TKR') {
        style = 'background: linear-gradient(135deg, #E01E37 0%, #111111 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('BARBADOS') || t === 'BR') {
        style = 'background: linear-gradient(135deg, #00267F 0%, #FFC72C 100%); color: #FFFFFF; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('GUYANA') || t === 'GAW') {
        style = 'background: linear-gradient(135deg, #009E49 0%, #E31837 100%); color: #FFD700; border-color: #fff; text-shadow: 2px 2px 4px #000;';
    } else if (t.includes('SYDNEY') || t.includes('MELBOURNE') || t.includes('PERTH') || t.includes('HOBART') || t.includes('ADELAIDE') || t.includes('BRISBANE')) {
        style = 'background: linear-gradient(135deg, #0F2027 0%, #203A43 50%, #2C5364 100%); color: #FFD700; border-color: #FFD700; text-shadow: 2px 2px 4px #000;';
    }

    const womenPill = isWomen
        ? `<span class="women-pill">W</span>`
        : '';

    return `<div class="flag" id="${elementId}" style="${style}" title="${raw}"><span class="flag-label">${shortLabel}</span>${womenPill}</div>`;
}

const flag1Html = buildTeamBadgeHtml(sheetData.team1, 'flag1');
const flag2Html = buildTeamBadgeHtml(sheetData.team2, 'flag2');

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

// 🎵 ONLY YOUR 16 SONGS (01.mp3 - 16.mp3) ROTATION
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

        // Pehle 01..16 numbered tracks check karo
        const numberedSongs = fs.readdirSync(dir)
            .filter(f => {
                const ext = path.extname(f).toLowerCase();
                return allowedExts.includes(ext) && /^(0?[1-9]|1[0-6])\b/.test(f);
            })
            .sort()
            .map(f => path.join(dir, f));

        if (numberedSongs.length > 0) {
            allSongs = numberedSongs;
            break;
        }

        // Agar numbered naam nahi hain toh directory ke audio tracks lo
        const fallbackSongs = fs.readdirSync(dir)
            .filter(f => allowedExts.includes(path.extname(f).toLowerCase()))
            .sort()
            .map(f => path.join(dir, f));

        if (fallbackSongs.length > 0) {
            allSongs = fallbackSongs;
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

// 🚀 TERA FINAL HTML ENGINE (DYNAMIC DATA + 12s TIMELINE + OVERFLOW SAFE) 🚀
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
        
        .header-top { position: absolute; top: 60px; left: 30px; right: 30px; width: calc(100% - 60px); display: flex; justify-content: center; align-items: center; gap: 20px; z-index: 20; animation: headerDrop 12s linear forwards; }
        .flag { max-width: 390px; min-width: 170px; padding: 0 22px; height: 110px; border-radius: 10px; border: 3px solid #fff; display: inline-flex; justify-content: center; align-items: center; gap: 10px; font-size: 38px; font-weight: bold; letter-spacing: 1px; color: white; box-shadow: 0 0 15px rgba(255,255,255,0.3); animation: floatFlag 3s ease-in-out infinite; overflow: hidden; }
        .flag-label { max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .women-pill { background: #8E1B2B; color: #FFFFFF; border: 2px solid #FFD700; border-radius: 6px; padding: 2px 8px; font-size: 24px; line-height: 1.1; text-shadow: none; flex-shrink: 0; }
        .vs-text { font-size: 72px; font-style: italic; font-weight: bold; background: linear-gradient(to bottom, #FFDF00, #D4AF37); -webkit-background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0px 5px 5px rgba(0,0,0,0.8)) drop-shadow(0px 0px 15px rgba(255,215,0,0.6)); animation: pulseVS 1.5s ease-in-out infinite alternate; margin: 0 10px; flex-shrink: 0; }
        
        .footer { position: absolute; bottom: 40px; left: 24px; right: 24px; width: calc(100% - 48px); display: flex; justify-content: space-between; align-items: center; gap: 16px; z-index: 20; }
        
        .socials { display: flex; gap: 22px; flex-shrink: 0; }
        .icon { width: 68px; height: 68px; background: white; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 38px; opacity: 0; animation: flyInIcons 1.5s ease-out forwards; }
        .icon.fb { animation-delay: 0.2s; color: #1877F2; } 
        .icon.wa { animation-delay: 0.4s; color: #25D366; font-size: 42px; } 
        .icon.yt { animation-delay: 0.6s; color: #FF0000; } 
        .icon.ig { animation-delay: 0.8s; color: #E4405F; font-size: 42px; }
        
        .logo-container { display: flex; align-items: center; gap: 14px; max-width: 560px; overflow: hidden; }
        .logo-img { width: 105px; height: 105px; object-fit: contain; border-radius: 50%; border: 4px solid gold; background: #000; flex-shrink: 0; }
        .logo { background: #111; color: gold; border: 4px solid gold; border-radius: 15px; padding: 14px 26px; font-size: 38px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 430px; }
        
        .scene-1 { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10; animation: scene1Visibility 12s linear forwards; overflow: hidden; }
        .s1-bg { position: absolute; width: 100%; height: 100%; object-fit: cover; opacity: 0.5; background: linear-gradient(to bottom, #1a1a1a, #000); z-index: 0; }
        .player-img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; animation: s1ImageAnim 12s linear forwards; z-index: 1; overflow: hidden; }
        .s1-text { position: absolute; top: 250px; max-height: 1050px; font-size: 72px; color: #fff; writing-mode: vertical-rl; text-shadow: 2px 2px 0px #000, 0 0 20px red; letter-spacing: 10px; text-transform: uppercase; z-index: 3; overflow: hidden; text-overflow: ellipsis; }
        .s1-text.left { left: 32px; animation: s1LeftText 12s linear forwards; }
        .s1-text.right { right: 32px; animation: s1RightText 12s linear forwards; }
        .question-box {
            position: absolute;
            top: 980px;
            left: 50%;
            max-width: 980px;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.82);
            border: 3px solid #FFD700;
            border-radius: 22px;
            padding: 18px 42px;
            color: #FFFFFF;
            font-size: 72px;
            font-weight: bold;
            letter-spacing: 2px;
            text-shadow: 0 4px 12px rgba(0, 0, 0, 0.95);
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.8);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            animation: s1QuestionBox 12s linear forwards;
            z-index: 4;
        }
        .question-box .highlight-word {
            color: #FFD700;
        }
        
        .scene-2 { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 5; opacity: 0; animation: scene2Visibility 12s linear forwards; overflow: hidden; }
        .s2-bg { position: absolute; width: 100%; height: 100%; object-fit: cover; opacity: 0.6; background: #002200; }
        .s2-text { position: absolute; top: 250px; max-height: 1050px; font-size: 62px; color: #00ff00; writing-mode: vertical-rl; letter-spacing: 10px; text-transform: lowercase; text-shadow: 2px 2px 5px #000; overflow: hidden; text-overflow: ellipsis; }
        .s2-text.left { left: 32px; animation: s2LeftText 12s linear forwards; }
        .s2-text.right { right: 32px; animation: s2RightText 12s linear forwards; }
        
        .next-score-box { position: absolute; top: 230px; left: 50%; transform: translateX(-50%); width: 680px; max-width: 82%; background: rgba(0, 0, 0, 0.82); border: 5px solid #00ff00; text-align: center; padding: 16px 24px; opacity: 0; animation: s2BoxAnim 12s linear forwards; z-index: 3; overflow: hidden; }
        .next-score-box h2 { color: #00ff00; font-size: 48px; letter-spacing: 5px; margin: 0 0 6px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .next-score-box .runs { color: #fff; font-size: 66px; text-shadow: 0 0 10px #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        
        .score-pattern { position: absolute; top: 600px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 5px; z-index: 2; }
        .pattern-title { position: absolute; top: 1400px; left: 50%; transform: translateX(-50%); color: white; font-size: 52px; letter-spacing: 12px; white-space: nowrap; opacity: 0; animation: s2TitleAnim 12s linear forwards; z-index: 2; }
        
        .score-item { display: flex; flex-direction: column; align-items: center; opacity: 0; }
        .arrow { color: #00ff00; font-size: 60px; font-family: Arial, sans-serif; }
        .num { color: white; font-size: 65px; font-weight: bold; white-space: nowrap; }
        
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
        
        @keyframes s2TitleAnim { 0%, 42% { opacity: 0; letter-spacing: 50px; } 48%, 100% { opacity: 1; letter-spacing: 12px; } }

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
            ${flag1Html}
            <div class="vs-text">V/S</div>
            ${flag2Html}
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
