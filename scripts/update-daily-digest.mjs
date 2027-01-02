import fs from "node:fs";
import path from "node:path";

const OUT_PATH = path.resolve(process.cwd(), "public", "data", "digests.json");

const RSS_FEEDS = [
  { label: "NHK政治", defaultDomain: "japan-politics", defaultRegion: "国内", url: "https://www3.nhk.or.jp/rss/news/cat4.xml" },
  { label: "NHK国際", defaultDomain: "world-governance", defaultRegion: "国際", url: "https://www3.nhk.or.jp/rss/news/cat6.xml" },
  { label: "NHK経済", defaultDomain: "economy-trade", defaultRegion: "国内×国際", url: "https://www3.nhk.or.jp/rss/news/cat5.xml" },
  {
    label: "GoogleNews政治",
    defaultDomain: "japan-politics",
    defaultRegion: "国内",
    url: "https://news.google.com/rss/search?q=%E6%97%A5%E6%9C%AC+%E6%94%BF%E6%B2%BB+%E5%9B%BD%E4%BC%9A+%E6%94%BF%E7%AD%96&hl=ja&gl=JP&ceid=JP:ja",
  },
  {
    label: "GoogleNews国際",
    defaultDomain: "world-governance",
    defaultRegion: "国際",
    url: "https://news.google.com/rss/search?q=%E5%9B%BD%E9%80%A3+OR+G7+OR+EU+OR+%E9%96%A2%E7%A8%8E+%E5%A4%96%E4%BA%A4&hl=ja&gl=JP&ceid=JP:ja",
  },
];

// Rich 30+ rotating beginner terms so every single day gets a fresh, non-repeating "今日の1語"
const WORD_OF_THE_DAY_BANK = [
  {
    id: "term-primary-balance",
    term: "プライマリーバランス（基礎的財政収支）",
    reading: "プライマリーバランス",
    domain: "japan-politics",
    shortDef: "借金の元利払いを除いた、税収と政策経費の収支バランス。",
    detail: "国の家計簿が『その年の税収だけで政策費をまかなえているか』を見る指標です。黒字化を目指す財政規律派と、成長投資を優先する積極財政派の議論に必ず登場します。",
  },
  {
    id: "term-boj-rate",
    term: "政策金利（日銀の利上げ・利下げ）",
    reading: "せいさくきんり",
    domain: "economy-trade",
    shortDef: "中央銀行（日銀）が景気と物価を調整するために決める基準金利。",
    detail: "金利を上げると物価高や円安を抑える効果がある一方、企業の借入コストや変動型の住宅ローン金利も上がるため、日銀は常に難しい舵取りを迫られます。",
  },
  {
    id: "term-economic-security",
    term: "経済安全保障（けいざいあんぜんほしょう）",
    reading: "けいざいあんぜんほしょう",
    domain: "security",
    shortDef: "半導体・エネルギー・食料など重要物資を他国に握られないように守る戦略。",
    detail: "安い国から自由に買うグローバル化から一転、有事や対立時でも国の生活と産業が止まらないよう、同盟国との供給網（サプライチェーン）分散や国内投資を進める考え方です。",
  },
  {
    id: "term-global-south",
    term: "グローバルサウス",
    reading: "グローバルサウス",
    domain: "world-governance",
    shortDef: "インド・ASEAN・アフリカ・中南米など、発言力を強める新興国・途上国群。",
    detail: "欧米（G7）にも中露にも完全には偏らず、自国の経済成長やエネルギー確保を優先して実利外交を展開するため、国連投票や国際ルール作りのカギを握っています。",
  },
  {
    id: "term-imf",
    term: "IMF（国際通貨基金）",
    reading: "アイエムエフ",
    domain: "world-governance",
    shortDef: "通貨危機や財政破綻の危機にある国へ緊急融資を行う国際機関。",
    detail: "世界経済の『救急車』のような存在で、各国の経済成長率見通しの発表や、途上国の債務危機対応のニュースで頻繁に登場します。",
  },
  {
    id: "term-nato",
    term: "NATO（北大西洋条約機構）",
    reading: "ナトー",
    domain: "security",
    shortDef: "アメリカと欧州諸国が結ぶ集団防衛の軍事同盟（1カ国への攻撃を全体への攻撃とみなす）。",
    detail: "冷戦期に発足し、ウクライナ侵攻後は北欧も加盟して拡大。近年は米国が欧州各国に防衛費の大幅増額を求める議論が焦点になっています。",
  },
  {
    id: "term-sanctions",
    term: "経済制裁（けいざいせいさい）",
    reading: "けいざいせいさい",
    domain: "security",
    shortDef: "武力を使わずに相手の行動を変えさせるため、貿易禁止や資産凍結を行う措置。",
    detail: "ドル決済網（SWIFT）からの排除や原油の禁輸が代表例ですが、制裁対象国が別ルートで貿易を続けると効果が薄れたり、世界の資源価格が上がったりする副作用もあります。",
  },
  {
    id: "term-policy-speech",
    term: "施政方針演説（しせいほうしんえんぜつ）",
    reading: "しせいほうしんえんぜつ",
    domain: "japan-politics",
    shortDef: "通常国会の冒頭で、首相が1年間の重要政策とビジョンを国民・国会に示す演説。",
    detail: "この演説の直後に与野党の各党首による『代表質問』が行われ、その年の国会の最大の対立テーマがはっきり見えてきます。",
  },
  {
    id: "term-upper-house-supremacy",
    term: "衆議院の優越（しゅうぎいんのゆうえつ）",
    reading: "しゅうぎいんのゆうえつ",
    domain: "japan-politics",
    shortDef: "予算・条約・首相指名で衆議院の判断が参議院より優先されるルール。",
    detail: "衆議院は任期が4年と短く解散もあるため『最新の民意に近い』と位置づけられており、参議院と意見が割れても最終決定できる仕組みになっています。",
  },
  {
    id: "term-decoupling",
    term: "デカップリングとデリスキング",
    reading: "デカップリングとデリスキング",
    domain: "economy-trade",
    shortDef: "特定国との経済を完全に切り離す（デカップリング）か、危険分野だけ減らす（デリスキング）かの違い。",
    detail: "米中対立の中で、全面遮断は世界経済への打撃が大きすぎるため、日本やEUは半導体など重要分野だけ依存を下げる『デリスキング』を基本路線としています。",
  },
  {
    id: "term-hormuz",
    term: "ホルムズ海峡（ほるむずかいきょう）",
    reading: "ほるむずかいきょう",
    domain: "tech-energy",
    shortDef: "ペルシャ湾と外海を結ぶ、世界の原油輸送の約2〜3割が通る最重要チョークポイント。",
    detail: "日本が輸入する原油の大部分がこの狭い海峡を通過するため、イラン周辺の軍事緊張が高まると真っ先に原油価格や日本のガソリン・電気代へ波及します。",
  },
  {
    id: "term-icc",
    term: "ICC（国際刑事裁判所）",
    reading: "アイシーシー",
    domain: "world-governance",
    shortDef: "戦争犯罪や人道に対する罪を犯した『個人』を裁く常設の国際裁判所。",
    detail: "国同士の紛争を扱う国際司法裁判所（ICJ）とは異なり、国家指導者個人への逮捕状を発行できます。ただし米露中などは非加盟のため執行力に課題があります。",
  },
  {
    id: "term-retaliatory-tariff",
    term: "報復関税（ほうふくかんぜい）",
    reading: "ほうふくかんぜい",
    domain: "economy-trade",
    shortDef: "相手国から高い関税をかけられたときに、対抗して相手国の輸入品に関税を上乗せする措置。",
    detail: "相手国の政治的に痛い産業（農産品や自動車など）を狙い撃ちにするのが定番ですが、エスカレートすると双方の物価上昇を招く『貿易戦争』に発展します。",
  },
  {
    id: "term-sovereign-bond",
    term: "国債と長期金利（こくさいとちょうききんり）",
    reading: "こくさいとちょうききんり",
    domain: "japan-politics",
    shortDef: "国が発行する借用証書が国債、その取引利回りの代表が長期金利。",
    detail: "積極財政で国債の発行が増える見通しになると市場が財政悪化を警戒して長期金利が上がり、結果として住宅ローン固定金利や企業の資金調達コストも上昇します。",
  },
  {
    id: "term-dissolution",
    term: "衆議院の解散（しゅうぎいんのかいさん）",
    reading: "しゅうぎいんのかいさん",
    domain: "japan-politics",
    shortDef: "任期満了前に衆議院議員全員の職を解き、総選挙で国民に信を問うこと。",
    detail: "首相の『専権事項』とされ、内閣支持率が高いタイミングや重要政策の是非を問うときに切り札として使われます（参議院には解散がありません）。",
  },
  {
    id: "term-carbon-border",
    term: "CBAM（国境炭素調整措置）",
    reading: "シーバム",
    domain: "tech-energy",
    shortDef: "CO2排出量が多い輸入品に事実上の環境関税を課すEUの新ルール。",
    detail: "鉄鋼やアルミなどの製造時にCO2を多く出す国からの輸入品に負担を求める仕組みで、日本の製造業も脱炭素データ開示やグリーン鋼材への対応を迫られています。",
  },
  {
    id: "term-ceasefire",
    term: "停戦合意と和平交渉（ていせんごういとわへいこうしょう）",
    reading: "ていせんごういとわへいこうしょう",
    domain: "security",
    shortDef: "戦闘を一時止めるのが『停戦』、領土や賠償など根本解決まで結ぶのが『和平』。",
    detail: "停戦しても監視体制や安全の保証がなければ再燃しやすいため、国際ニュースでは『誰が停戦を仲介・保証するか』が重要な見極めポイントになります。",
  },
  {
    id: "term-fx-intervention",
    term: "為替介入（かわせかいにゅう）",
    reading: "かわせかいにゅう",
    domain: "economy-trade",
    shortDef: "急激な円安や円高を抑えるため、財務省の指示で日銀が市場で通貨を売買すること。",
    detail: "円安阻止の『ドル売り・円買い』介入は一時的なスピード調整には効きますが、日米の金利差という根本原因が変わらないと流れを完全に反転させるのは難しいとされます。",
  },
  {
    id: "term-social-security",
    term: "社会保障給付費（しゃかいほしょうきゅうふひ）",
    reading: "しゃかいほしょうきゅうふひ",
    domain: "daily-life",
    shortDef: "年金・医療・介護・子育て支援として国や自治体から支払われる総額。",
    detail: "日本の国家予算の約3分の1を占める最大の支出項目です。高齢化で毎年自動的に増えるため、消費税・社会保険料・医療費自己負担の議論が絶えません。",
  },
  {
    id: "term-g7-g20",
    term: "G7とG20の違い",
    reading: "ジーセブンとジートゥエンティ",
    domain: "world-governance",
    shortDef: "G7は先進7カ国の価値観チーム、G20は中国・インド等も含む世界経済の調整の場。",
    detail: "G7は制裁や民主主義の原則でまとまりやすい一方、気候変動や債務問題など地球規模の課題はG20で新興国の合意を得なければ動かせないのが現代の現実です。",
  },
];

function getTodayJst() {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

function decodeXml(str) {
  return String(str ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchRssItems() {
  const all = await Promise.all(
    RSS_FEEDS.map(async (feed) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(feed.url, {
          signal: controller.signal,
          headers: { "User-Agent": "SeijiPulseBot/1.0" },
        });
        clearTimeout(timer);
        if (!res.ok) return [];
        const xml = await res.text();
        const items = [];
        for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
          if (items.length >= 6) break;
          const block = match[1];
          const title = decodeXml(block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
          const desc = decodeXml(block.match(/<description>([\s\S]*?)<\/description>/i)?.[1] ?? "");
          const pubDate = decodeXml(block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] ?? "");
          if (title) {
            items.push({
              title: title.replace(/\s*-\s*[^-]+$/, "").trim(),
              desc,
              pubDate,
              source: feed.label,
              defaultDomain: feed.defaultDomain,
              defaultRegion: feed.defaultRegion,
            });
          }
        }
        return items;
      } catch {
        return [];
      }
    })
  );
  return all.flat();
}

function classifyTopicMeta(title, desc, fallbackDomain, fallbackRegion) {
  const text = `${title} ${desc}`;
  const nodes = new Set();
  let domain = fallbackDomain;
  let region = fallbackRegion;
  let storyId = "story-jp-fiscal";
  let structurePoint =
    "政治・行政の決定は『誰の利益を優先し、どの財源・ルールを動かすか』で対立軸が生まれます。背景の力関係を押さえると続報が追いやすくなります。";
  let lifeImpact =
    "政策や国際情勢の変化は、数週間〜数カ月かけて物価・為替・金利・税金などの形で私たちの暮らしへ波及します。";

  if (/予算|税|減税|財務|国債|物価|賃上げ/.test(text)) {
    domain = "japan-politics";
    region = "国内";
    storyId = "story-jp-fiscal";
    nodes.add("jp-budget");
    nodes.add("life-prices");
    if (/消費税|減税/.test(text)) nodes.add("jp-tax-cut");
    if (/国会|与党|野党|首相|法案/.test(text)) nodes.add("jp-diet");
    structurePoint =
      "政府の政策方針は閣議決定と通常国会での審議を経て予算・法律として動き出します。物価高対策と財源（税収・国債）のバランスが常に最大の論点です。";
    lifeImpact =
      "手取り・食費・補助金・住宅ローン金利など家計に直結する動きのため、国会審議の行方が暮らしにそのまま跳ね返ります。";
  } else if (/国会|首相|内閣|自民|野党|選挙|大臣|政党/.test(text)) {
    domain = "japan-politics";
    region = "国内";
    storyId = "story-jp-fiscal";
    nodes.add("jp-diet");
    nodes.add("jp-budget");
    structurePoint =
      "国会は多数決の場であり、与党と野党の議席バランス（少数与党・連立協議など）が重要法案や予算案のスピードと中身を左右します。";
    lifeImpact =
      "どの政党の主張が政策に反映されるかによって、減税・社会保障・子育て支援の優先順位が変わります。";
  }

  if (/関税|貿易|USTR|WTO|輸出|自動車|EV|為替|円安|日銀|金利/.test(text)) {
    domain = "economy-trade";
    region = "国内×国際";
    storyId = "story-trade-realignment";
    nodes.add("us-tariff");
    nodes.add("wto-rules");
    nodes.add("jp-export");
    nodes.add("life-prices");
    structurePoint =
      "世界貿易は多国間ルール（WTO）から大国間の関税・規制交渉へと軸足が移っています。輸出産業の収益やサプライチェーン再編に直結する動きです。";
    lifeImpact =
      "企業の業績・賃上げ余力だけでなく、為替や輸入コストを通じてスーパーや家電・日用品の価格にも波及します。";
  }

  if (/イラン|イスラエル|中東|原油|ガザ|紅海|ホルムズ|サウジ|エネルギー/.test(text)) {
    domain = "security";
    region = "国際";
    storyId = "story-global-order";
    nodes.add("mideast-energy");
    nodes.add("us-foreign");
    nodes.add("un-sc");
    nodes.add("life-prices");
    structurePoint =
      "中東はエネルギー輸送の要衝であり、米・イスラエル・イランや湾岸諸国の力関係が変化すると国際安全保障と資源市場が同時に揺れます。";
    lifeImpact =
      "原油やLNGの調達コスト上昇を通じて、日本のガソリン代・電気ガス代・物流費へ波及するリスクがあります。";
  } else if (/国連|安保理|ウクライナ|ロシア|中国|アメリカ|トランプ|EU|欧州|外交|軍事|防衛|キューバ/.test(text)) {
    domain = /EU|国連|G7|G20/.test(text) ? "world-governance" : "security";
    region = "国際";
    storyId = "story-global-order";
    nodes.add("un-sc");
    nodes.add("us-foreign");
    if (/EU|欧州|仏|独/.test(text)) nodes.add("eu-strategy");
    structurePoint =
      "世界政府は存在しないため、国連安保理（拒否権構造）やG7・EUといった国際枠組みと、米中露欧の力関係のせめぎ合いで秩序が動いています。";
    lifeImpact =
      "地政学リスクの高まりは為替・株価・エネルギー価格や日本の安全保障・外交政策の優先度に影響します。";
  }

  if (nodes.size === 0) {
    nodes.add(domain === "japan-politics" ? "jp-diet" : "un-sc");
    nodes.add("life-prices");
  }

  return {
    domain,
    region,
    relatedNodeIds: Array.from(nodes).slice(0, 4),
    relatedStoryId: storyId,
    structurePoint,
    lifeImpact,
  };
}

function pickNextWordOfTheDay(existingData, today) {
  const usedTerms = new Set([
    ...(existingData.digests ?? []).map((d) => d.wordOfTheDay?.term).filter(Boolean),
    ...(existingData.glossary ?? []).map((g) => g.term).filter(Boolean),
  ]);
  const fresh = WORD_OF_THE_DAY_BANK.find((w) => !usedTerms.has(w.term));
  const chosen = fresh ?? WORD_OF_THE_DAY_BANK[Math.abs(today.split("-").reduce((a, b) => a + Number(b), 0)) % WORD_OF_THE_DAY_BANK.length];
  return {
    ...chosen,
    addedDate: today,
  };
}

async function generateWithGeminiIfAvailable(today, rssItems, existingData) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const recentTitles = (existingData.digests ?? [])
    .slice(0, 3)
    .flatMap((d) => (d.topics ?? []).map((t) => t.title))
    .join(" / ");
  const usedWords = (existingData.digests ?? [])
    .map((d) => d.wordOfTheDay?.term)
    .filter(Boolean)
    .join("、");

  const headlineList = rssItems
    .slice(0, 20)
    .map((i) => `- [${i.source}] ${i.title}${i.desc ? `（${i.desc.slice(0, 70)}）` : ""}`)
    .join("\n");

  const prompt = `あなたは忙しい社会人のための「1分で分かる日本政治・世界行政ナビ」の編集長です。
今日の日付（日本時間）: ${today}

本日取得した最新ニュース一覧:
${headlineList}

直近で既に取り上げた話題（重複を避け、進展があれば続報にしてください）:
${recentTitles}

すでに使った「今日の1語」（重複禁止）:
${usedWords}

利用可能な相関図ノードID:
us-tariff, wto-rules, eu-strategy, us-foreign, un-sc, mideast-energy, jp-export, jp-diet, jp-budget, jp-tax-cut, life-prices

利用可能なストーリーID:
story-jp-fiscal, story-trade-realignment, story-global-order

厳密なJSONのみ出力してください:
{
  "headline": "今日の全体を一言で表す38文字以内の見出し",
  "topics": [
    {
      "domain": "japan-politics | world-governance | economy-trade | security | daily-life | tech-energy",
      "region": "国内 | 国際 | 国内×国際",
      "title": "30〜44文字の分かりやすい見出し",
      "summary": "何が起きたか2〜3文（110〜160文字）",
      "structurePoint": "背景・仕組みとのつながり（90〜130文字）",
      "lifeImpact": "生活・家計への影響（60〜100文字）",
      "impactLevel": 3,
      "relatedNodeIds": ["jp-diet", "life-prices"],
      "relatedStoryId": "story-jp-fiscal",
      "keyTerms": ["用語1", "用語2"],
      "sources": ["NHK政治"]
    }
  ],
  "wordOfTheDay": {
    "term": "今日の1語（政治・行政・国際経済の重要用語）",
    "reading": "よみがな",
    "domain": "japan-politics | world-governance | economy-trade | security | daily-life | tech-energy",
    "shortDef": "35文字以内のひとこと定義",
    "detail": "初心者でも30秒で分かる解説（100〜140文字）"
  }
}`;

  for (const model of ["gemini-3.8-flash", "gemini-2.5-flash"]) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (!res.ok) continue;
      const json = await res.json();
      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
      if (!raw) continue;
      const parsed = JSON.parse(raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim());
      if (!Array.isArray(parsed.topics) || parsed.topics.length === 0) continue;

      const word = {
        id: `term-${today}-${Math.random().toString(36).slice(2, 6)}`,
        term: parsed.wordOfTheDay.term,
        reading: parsed.wordOfTheDay.reading,
        domain: parsed.wordOfTheDay.domain || "japan-politics",
        shortDef: parsed.wordOfTheDay.shortDef,
        detail: parsed.wordOfTheDay.detail,
        addedDate: today,
      };
      return {
        date: today,
        headline: parsed.headline,
        readMinutes: 2,
        generatedBy: "ai-gateway",
        updatedAt: new Date().toISOString(),
        topics: parsed.topics.slice(0, 3).map((t, idx) => ({
          id: `${today}-ai-${idx + 1}`,
          domain: t.domain || "japan-politics",
          region: t.region || "国内×国際",
          title: t.title,
          summary: t.summary,
          structurePoint: t.structurePoint,
          lifeImpact: t.lifeImpact,
          impactLevel: t.impactLevel === 1 || t.impactLevel === 2 || t.impactLevel === 3 ? t.impactLevel : 2,
          relatedNodeIds: Array.isArray(t.relatedNodeIds) ? t.relatedNodeIds : ["jp-diet"],
          relatedStoryId: t.relatedStoryId || "story-jp-fiscal",
          keyTerms: Array.isArray(t.keyTerms) ? t.keyTerms : [],
          sources: Array.isArray(t.sources) ? t.sources : ["RSS報道"],
        })),
        wordOfTheDay: word,
      };
    } catch {
      // try next model
    }
  }
  return null;
}

function buildRssDigest(today, rssItems, existingData) {
  const seenTitles = new Set(
    (existingData.digests ?? []).slice(0, 3).flatMap((d) => (d.topics ?? []).map((t) => t.title.slice(0, 14)))
  );

  const uniqueItems = [];
  const usedKeys = new Set();
  for (const item of rssItems) {
    const key = item.title.slice(0, 14);
    if (usedKeys.has(key) || seenTitles.has(key)) continue;
    usedKeys.add(key);
    uniqueItems.push(item);
  }

  const jpItem =
    uniqueItems.find((i) => i.source === "NHK政治" || i.source === "GoogleNews政治") ?? uniqueItems[0];
  const worldItem =
    uniqueItems.find(
      (i) => i !== jpItem && (i.source === "NHK国際" || i.source === "GoogleNews国際")
    ) ?? uniqueItems[1];
  const econOrThird =
    uniqueItems.find(
      (i) => i !== jpItem && i !== worldItem && (i.source === "NHK経済" || i.source === "NHK国際")
    ) ?? uniqueItems.find((i) => i !== jpItem && i !== worldItem);

  const picked = [jpItem, worldItem, econOrThird].filter(Boolean).slice(0, 3);
  if (picked.length === 0) return null;

  const pickedSet = new Set(picked);
  const remaining = uniqueItems.filter((i) => !pickedSet.has(i));
  const extraJp = remaining.find((i) => i.source === "NHK政治" || i.source === "GoogleNews政治");
  const extraWorld = remaining.find((i) => i !== extraJp && (i.source === "NHK国際" || i.source === "GoogleNews国際"));
  const extraMix = remaining.find((i) => i !== extraJp && i !== extraWorld && i.source === "NHK経済") ??
    remaining.find((i) => i !== extraJp && i !== extraWorld);
  const extraPicked = [extraJp, extraWorld, extraMix].filter(Boolean).slice(0, 3);

  const toTopicObj = (item, idx, prefix) => {
    const meta = classifyTopicMeta(item.title, item.desc, item.defaultDomain, item.defaultRegion);
    const summaryText =
      item.desc && item.desc.length >= 25
        ? item.desc.slice(0, 165) + (item.desc.length > 165 ? "…" : "")
        : `${item.source}の最新報道として「${item.title}」が伝えられました。関連する国内政策や国際関係の動きとして注目されています。`;
    return {
      id: `${today}-${prefix}-${idx + 1}`,
      domain: meta.domain,
      region: meta.region,
      title: item.title.slice(0, 48),
      summary: summaryText,
      structurePoint: meta.structurePoint,
      lifeImpact: meta.lifeImpact,
      impactLevel: idx < 2 ? 3 : 2,
      relatedNodeIds: meta.relatedNodeIds,
      relatedStoryId: meta.relatedStoryId,
      keyTerms: [item.source],
      sources: [item.source],
    };
  };

  const topics = picked.map((item, idx) => toTopicObj(item, idx, "rss"));
  const extraTopics = extraPicked.map((item, idx) => toTopicObj(item, idx, "rss-extra"));

  const wordOfTheDay = pickNextWordOfTheDay(existingData, today);
  const headline = topics
    .map((t) => t.title.slice(0, 16))
    .join(" ／ ")
    .slice(0, 48);

  return {
    date: today,
    headline,
    readMinutes: 2,
    generatedBy: "seed",
    updatedAt: new Date().toISOString(),
    topics,
    extraTopics,
    wordOfTheDay,
  };
}

async function main() {
  const today = getTodayJst();
  const force = process.env.FORCE_UPDATE === "true";

  let existing = { digests: [], glossary: [], lastUpdatedAt: null };
  if (fs.existsSync(OUT_PATH)) {
    existing = JSON.parse(fs.readFileSync(OUT_PATH, "utf8"));
  }

  const alreadyHasToday = (existing.digests ?? []).some((d) => d.date === today);
  if (alreadyHasToday && !force) {
    console.log(`Digest for ${today} already exists. Skipping.`);
    return;
  }

  console.log(`Fetching live RSS news for ${today}...`);
  const rssItems = await fetchRssItems();
  console.log(`Fetched ${rssItems.length} RSS items.`);

  const newDigest =
    (await generateWithGeminiIfAvailable(today, rssItems, existing)) ??
    buildRssDigest(today, rssItems, existing);

  if (!newDigest) {
    console.log("No new digest could be generated.");
    return;
  }

  const otherDigests = (existing.digests ?? []).filter((d) => d.date !== today);
  const digests = [newDigest, ...otherDigests].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);

  const glossaryMap = new Map();
  if (newDigest.wordOfTheDay?.term) {
    glossaryMap.set(newDigest.wordOfTheDay.term, newDigest.wordOfTheDay);
  }
  for (const g of existing.glossary ?? []) {
    if (g?.term && !glossaryMap.has(g.term)) glossaryMap.set(g.term, g);
  }

  const payload = {
    digests,
    glossary: Array.from(glossaryMap.values()).slice(0, 120),
    lastUpdatedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2), "utf8");
  console.log(`Updated ${OUT_PATH} with ${today} (${newDigest.topics.length} topics, word: ${newDigest.wordOfTheDay.term}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
