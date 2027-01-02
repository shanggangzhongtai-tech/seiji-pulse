import type { AppDataPayload, DomainKey } from "../types";

export const DOMAIN_META: Record<
  DomainKey,
  { label: string; shortLabel: string; color: string; bg: string; border: string }
> = {
  "japan-politics": {
    label: "日本政治",
    shortLabel: "日本政治",
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.45)",
  },
  "world-governance": {
    label: "世界行政・国際機関",
    shortLabel: "世界行政",
    color: "#a78bfa",
    bg: "rgba(167, 139, 250, 0.14)",
    border: "rgba(167, 139, 250, 0.45)",
  },
  "economy-trade": {
    label: "経済・貿易・関税",
    shortLabel: "経済・貿易",
    color: "#fbbf24",
    bg: "rgba(251, 191, 36, 0.14)",
    border: "rgba(251, 191, 36, 0.45)",
  },
  security: {
    label: "安全保障・外交",
    shortLabel: "安保・外交",
    color: "#fb7185",
    bg: "rgba(251, 113, 133, 0.14)",
    border: "rgba(251, 113, 133, 0.45)",
  },
  "daily-life": {
    label: "物価・家計・生活",
    shortLabel: "生活・物価",
    color: "#34d399",
    bg: "rgba(52, 211, 153, 0.14)",
    border: "rgba(52, 211, 153, 0.45)",
  },
  "tech-energy": {
    label: "エネルギー・技術",
    shortLabel: "エネ・技術",
    color: "#f97316",
    bg: "rgba(249, 115, 22, 0.14)",
    border: "rgba(249, 115, 22, 0.45)",
  },
};

export const SEED_DATA: AppDataPayload = {
  digests: [
    {
      date: "2027-01-02",
      headline: "通常国会1月21日召集へ調整、米・イスラエル軍がイラン攻撃開始、北米関税摩擦も激化",
      readMinutes: 2,
      generatedBy: "seed",
      updatedAt: "2027-01-02T20:15:00+09:00",
      topics: [
        {
          id: "2027-01-02-jp-diet",
          domain: "japan-politics",
          region: "国内",
          title: "通常国会を1月21日召集へ調整、第2次補正と過去最大151.7兆円予算案が焦点",
          summary:
            "政府・与党は2027年の通常国会を1月21日召集を軸に調整しています。序盤はガソリン補助金継続や災害復旧を盛り込んだ2026年度第2次補正予算案を審議し、続いて過去最大の2027年度当初予算案の年度内成立を目指します。",
          structurePoint:
            "少数与党のもとでは与党単独で予算や法案を通せないため、野党との政策協議や修正要求への対応が国会運営のカギを握ります。政治資金をめぐる追及も並行する見通しです。",
          lifeImpact:
            "ガソリン補助金や防災支援の継続、さらに4月からの食料品消費税減税の財源・実務がスムーズに進むかがこの通常国会で決まります。",
          impactLevel: 3,
          relatedNodeIds: ["jp-diet", "jp-budget", "jp-tax-cut", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["少数与党", "通常国会", "第2次補正予算"],
          sources: ["朝日放送・主要報道"],
        },
        {
          id: "2027-01-02-iran-strike",
          domain: "security",
          region: "国際",
          title: "米・イスラエル軍がイランへの攻撃を開始、日本政府も邦人保護を指示",
          summary:
            "イスラエル軍とアメリカ軍がイラン全土への攻撃を開始したと発表し、首都テヘランなど複数都市で爆発音が確認されたとロイター等が報じました。中東情勢が急激に緊迫化し、高市首相も邦人保護に万全を期すよう指示しています。",
          structurePoint:
            "年末の米・イスラエル首脳会談で確認された対イラン連携が実力行使へと発展した形です。国連安保理は大国の拒否権構造のため即時停戦の歯止めをかけにくく、地域紛争の拡大が懸念されます。",
          lifeImpact:
            "中東（ホルムズ海峡）は日本の原油輸入の約9割が通る大動脈のため、攻撃が長引くと原油高を通じてガソリン代・電気ガス代・輸送費に直撃します。",
          impactLevel: 3,
          relatedNodeIds: ["us-foreign", "mideast-energy", "un-sc", "life-prices"],
          relatedStoryId: "story-global-order",
          keyTerms: ["ホルムズ海峡", "邦人保護", "国連安保理・拒否権"],
          sources: ["ロイター・国内報道"],
        },
        {
          id: "2027-01-02-canada-tariff",
          domain: "economy-trade",
          region: "国内×国際",
          title: "米国のカナダ製自動車関税引き上げ方針（25%→35%）にカナダが対抗措置を検討",
          summary:
            "トランプ米政権がカナダ製の自動車・部品に対する関税を25%から35%へ引き上げる方針を示したのに対し、カナダのカーニー首相や政府内が報復関税など対抗措置の検討に入ったと報じられました。",
          structurePoint:
            "本来は自由貿易圏である北米（USMCA）の同盟国に対しても関税を交渉カードに使う保護主義が強まっており、WTOの多国間貿易ルールからの離脱傾向が一段と鮮明です。",
          lifeImpact:
            "日本の自動車メーカーもカナダやメキシコに北米向け工場を持っているため、部品・車両の関税上昇は輸出企業の収益や国内賃上げにも波及します。",
          impactLevel: 3,
          relatedNodeIds: ["us-tariff", "wto-rules", "jp-export", "life-prices"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["報復関税", "保護主義", "USTR"],
          sources: ["国際経済報道"],
        },
      ],
      extraTopics: [
        {
          id: "2027-01-02-extra-jp-nisa",
          domain: "daily-life",
          region: "国内",
          title: "1月から「こどもNISA」開始＆2027年度税制改正で東京→地方の税再配分を強化",
          summary:
            "2027年1月から0〜17歳を対象に年間60万円・総額600万円まで非課税投資できる「こどもNISA」が始まりました。また年末に閣議決定された税制改正大綱では、東京と地方の税収格差を是正するため都道府県の法人事業税の国税化比率を約3割から52%程度へ引き上げる方針が盛り込まれました。",
          structurePoint:
            "少子化対策の資産形成支援と、都市部に偏る法人税収を地方へ再配分する「税源偏在是正」は、自治体間の行政サービス格差を縮める日本政治の定番テーマです。",
          lifeImpact:
            "子育て世帯の教育資金づくりに新しい非課税枠が使える一方、大都市圏と地方の自治体予算・住民サービスの違いに影響します。",
          impactLevel: 2,
          relatedNodeIds: ["jp-budget", "jp-diet", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["こどもNISA", "税制改正大綱"],
          sources: ["首相官邸・読売新聞・大和総研"],
        },
        {
          id: "2027-01-02-extra-mix-defense",
          domain: "security",
          region: "国内×国際",
          title: "新たな「安保三文書」策定へ決断、防衛関係費は過去最大の13兆3,891億円",
          summary:
            "高市首相は年頭所感で、国際秩序の根本的変革や「経済の武器化」に対応するため新たな安全保障三文書の策定を決断したと言及しました。2027年度当初予算案でも防衛関係費等が過去最大の13兆3,891億円となり、AI・無人機・経済安保への投資が拡大しています。",
          structurePoint:
            "安保三文書（国家安全保障戦略など）は日本の外交・防衛の長期方針を定める設計図です。中東や東アジアの緊張激化を受け、日米同盟と国内防衛産業・先端技術投資を一体で進める流れが強まっています。",
          lifeImpact:
            "防衛費と社会保障費（40.8兆円）の両立が迫られるため、今後の財源確保（税収増・国債・歳出見直し）が家計や金利に跳ね返ります。",
          impactLevel: 3,
          relatedNodeIds: ["jp-budget", "us-foreign", "jp-diet"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["安保三文書", "経済安全保障"],
          sources: ["首相官邸・読売新聞"],
        },
        {
          id: "2027-01-02-extra-world-redsea",
          domain: "world-governance",
          region: "国際",
          title: "仏マクロン大統領が国際法尊重を強調、紅海機雷除去など各地で不安定情勢が継続",
          summary:
            "フランスのマクロン大統領は演説でウクライナ支援の継続と「力が法を支配する時代」に抗う国連憲章・国際法の尊重を訴えました。一方、紅海南部での機雷除去やスーダン内戦など、中東・アフリカ各地で海上物流や人道面のリスクが続いています。",
          structurePoint:
            "紅海・スエズ運河ルートは欧州とアジアを結ぶ海上貿易の大動脈です。大国の対立で国連の調整力が弱まるほど、地域武装勢力や内戦による物流寸断リスクが長期化しやすくなります。",
          lifeImpact:
            "紅海迂回によるコンテナ輸送費の上昇は、欧州・中東からの輸入品やエネルギー価格を押し上げる隠れたインフレ要因になります。",
          impactLevel: 2,
          relatedNodeIds: ["un-sc", "eu-strategy", "mideast-energy", "life-prices"],
          relatedStoryId: "story-global-order",
          keyTerms: ["法の支配", "国連憲章"],
          sources: ["国際報道・国内各紙"],
        },
      ],
      wordOfTheDay: {
        id: "term-minority-gov",
        term: "少数与党（しょうすうよとう）",
        reading: "しょうすうよとう",
        domain: "japan-politics",
        shortDef: "政権を握る与党の議席が衆議院の過半数に満たない状態。",
        detail:
          "予算案や法律を通すには過半数の賛成が必要なため、少数与党では与党だけで決められず、野党と政策ごとに交渉・妥協（部分連合）しながら国会を運営することになります。",
        addedDate: "2027-01-02",
      },
    },
    {
      date: "2027-01-01",
      headline: "高市首相「積極財政元年」と151兆円超予算案、米・精製銅15%関税発動、露ウ48時間停戦",
      readMinutes: 2,
      generatedBy: "ai-gateway",
      updatedAt: "2027-01-01T01:46:48+09:00",
      topics: [
        {
          id: "2027-01-01-pm-newyear",
          domain: "japan-politics",
          region: "国内",
          title: "高市首相が年頭所感「責任ある積極財政 元年」——151兆円超予算案で年明け国会へ",
          summary:
            "高市首相は1月1日の年頭所感で2027年を「責任ある積極財政 元年」と位置づけ、4月からの飲食料品消費税減税や就業者負担軽減支援金、国内投資の推進を強調しました。一方、一般会計151兆6,587億円の2027年度当初予算案をめぐり、立憲・国民など野党側は代替財源の不透明さや財政悪化を指摘しており、年明け通常国会で本格論戦となる見通しです。",
          structurePoint:
            "初の40兆円超となる社会保障費（40兆8,864億円）や過去最大の防衛関係費（13兆3,891億円）、新設の成長投資枠が歳出を押し上げました。税収増（約99.8兆円見込み）との両立や、金利上昇に伴う国債費（34兆6,657億円）の膨張が焦点です。",
          lifeImpact:
            "4月からの食料品減税や支援金で家計の負担軽減が進む一方、国債費の増加や金利上昇は住宅ローンや将来の税負担に直結します。",
          impactLevel: 3,
          relatedNodeIds: ["jp-budget", "jp-tax-cut", "jp-diet", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["積極財政", "国債費", "通常国会"],
          sources: ["首相官邸・読売新聞・毎日新聞"],
        },
        {
          id: "2027-01-01-copper-tariff",
          domain: "economy-trade",
          region: "国内×国際",
          title: "米トランプ政権、精製銅への15％追加関税を1月1日発動（2028年には30％へ）",
          summary:
            "トランプ米大統領は12月30日、米「通商拡大法232条」に基づき、輸入される精製銅に対して2027年1月1日から15％、2028年1月1日には30％の追加関税を課す大統領布告に署名しました。発表直後、ロンドン金属取引所（LME）や上海の先物市場で銅価格が急騰しました。",
          structurePoint:
            "ホワイトハウスはAIインフラや電力網に不可欠な銅の海外依存を下げ、国内生産を強化する「国家安全保障上の措置」と説明しています。WTO手続きを経ず大統領単独で発動できる232条の活用が拡大しています。",
          lifeImpact:
            "銅は送電線・EV・データセンター・家電の必須素材のため、国際価格高騰は日本の製造業の調達コストや電気製品・電力コストへ波及します。",
          impactLevel: 3,
          relatedNodeIds: ["us-tariff", "wto-rules", "jp-export", "life-prices"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["通商拡大法232条", "精製銅関税", "経済安全保障"],
          sources: ["ロイター・主要経済報道"],
        },
        {
          id: "2027-01-01-ru-ua-truce",
          domain: "security",
          region: "国際",
          title: "ロシア・ウクライナ間で年末年始の「48時間一時停戦」、違反の応酬も",
          summary:
            "米国の仲介でロシアとウクライナの間に12月30日夜（GMT）から1月1日にかけて48時間の一時停戦が実施され、米・UAE仲介による大規模な捕虜交換も進みました。一方、双方が相手の停戦違反を非難し、ハルキウでのドローン被害や停電など現場の緊張は解けていません。",
          structurePoint:
            "欧州米軍（USEUCOM）が監視枠組みを維持し、1月6〜8日のロシア正教クリスマスに合わせた追加停戦も計画されていますが、短期休戦が恒久的な和平交渉へつながるかは不透明な情勢です。",
          lifeImpact:
            "欧州の長期戦と停戦の不安定さは、世界のエネルギー・食料相場や日本の防衛・外交支援の方向性に継続的に影響します。",
          impactLevel: 3,
          relatedNodeIds: ["us-foreign", "un-sc", "eu-strategy"],
          relatedStoryId: "story-global-order",
          keyTerms: ["一時停戦", "捕虜交換", "和平交渉"],
          sources: ["ロイター・ガーディアン紙"],
        },
      ],
      extraTopics: [
        {
          id: "2027-01-01-extra-jp-nikkei",
          domain: "economy-trade",
          region: "国内",
          title: "日経平均が年末終値で史上初の6万円台突破、「成長投資枠」13兆円超で官民投資加速",
          summary:
            "2026年末の大納会で日経平均株価の年末終値が史上初めて6万円台に乗せ、3年連続で最高値を更新して新年を迎えました。政府は2027年度予算案に新設した「強く豊かな日本」投資枠や特別会計を通じ、AI・半導体・ロボット分野への複数年度支援を本格化させます。",
          structurePoint:
            "株高と企業業績の好調さが約99.8兆円という過去最大級の税収見込みを支えています。一方で、大企業の株高の恩恵を中小企業の賃上げや家計の手取りへどう波及させるかが政治課題です。",
          lifeImpact:
            "NISAや年金運用には追い風となる一方、インフレ下では賃上げが物価上昇を上回らないと生活の豊かさを実感しにくい構図が続きます。",
          impactLevel: 2,
          relatedNodeIds: ["jp-budget", "jp-export", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["積極財政", "特別会計"],
          sources: ["国内報道・首相官邸"],
        },
        {
          id: "2027-01-01-extra-mix-connectedcar",
          domain: "tech-energy",
          region: "国内×国際",
          title: "米国で中国製コネクテッドカー規制が1月1日発効、韓国など同盟国へも波及",
          summary:
            "中国など懸念国が関与するソフトウェア・部品を搭載した「コネクテッドカー（通信接続車）」の米国での輸入・販売を原則禁止する措置が2027年1月1日付で発効しました。データ流出や遠隔操作への安全保障上の懸念が理由で、韓国の軍事施設でも中国製車両の制限が広がっています。",
          structurePoint:
            "自動車が「走るスマホ」化する中、貿易規制の軸が従来の関税から「ソフトウェア・データ安全保障」へ移っています。サプライチェーンから特定国製部品を外す動きが日米欧韓で加速しています。",
          lifeImpact:
            "日本の自動車メーカーも米国向け車両のソフト・通信部品の調達網見直しを迫られ、開発コストや車両価格に影響します。",
          impactLevel: 3,
          relatedNodeIds: ["us-tariff", "jp-export", "eu-strategy"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["コネクテッドカー規制", "経済安全保障"],
          sources: ["JETRO・読売新聞・ロイター"],
        },
        {
          id: "2027-01-01-extra-world-euid",
          domain: "world-governance",
          region: "国際",
          title: "EU・インドネシア包括的経済連携協定（CEPA）が1月1日暫定適用開始",
          summary:
            "欧州議会の承認を経て、2027年1月1日からEUとインドネシアの包括的経済連携協定（CEPA）および投資保護協定の暫定適用が始まりました。同時にタイと欧州自由貿易連合（EFTA）のFTAも発効し、米国抜きの自由貿易ネットワーク拡大が進んでいます。",
          structurePoint:
            "米国が保護主義・高関税へ傾く一方、EUや東南アジア（ASEAN）諸国は二国間・地域間の経済連携協定（EPA/FTA）を結び合い、輸出先と重要鉱物（ニッケル等）の調達網を多角化しています。",
          lifeImpact:
            "欧州企業と東南アジアの結びつきが強まることで、EV電池素材やアジア市場における日本企業の競争環境にも影響が出ます。",
          impactLevel: 2,
          relatedNodeIds: ["eu-strategy", "wto-rules", "jp-export"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["CEPA（包括的経済連携協定）", "FTA"],
          sources: ["ロイター・国際通商報道"],
        },
      ],
      wordOfTheDay: {
        id: "term-section-232",
        term: "通商拡大法232条（つうしょうかくだいほう232じょう）",
        reading: "つうしょうかくだいほう232じょう",
        domain: "economy-trade",
        shortDef: "米国が「国家安全保障上の脅威」を理由に、大統領判断で関税を課せる条項。",
        detail:
          "1962年制定の米国法。通常は議会承認やWTOルールに沿う手続きが必要ですが、232条は米商務省の調査を経て大統領が単独で発動できるため、鉄鋼・アルミ・今回の精製銅など重要物資の保護主義的な切り札として使われます。",
        addedDate: "2027-01-01",
      },
    },
    {
      date: "2026-12-31",
      headline: "過去最大の2027年度予算案、米中通商休戦の延長、そして揺らぐ国際秩序",
      readMinutes: 2,
      generatedBy: "seed",
      updatedAt: "2026-12-31T21:00:00+09:00",
      topics: [
        {
          id: "2026-12-31-jp-budget",
          domain: "japan-politics",
          region: "国内",
          title: "2027年度当初予算案が過去最大の約151.7兆円で閣議決定",
          summary:
            "政府は12月25日、一般会計総額が過去最大となる約151.7兆円の2027年度予算案と約14.1兆円の補正予算案を閣議決定しました。戦略分野への成長投資枠や防衛力強化に重点配分しつつ、過去最大の税収見込み（約99.7兆円）で新規国債発行は約39.5兆円に抑えています。",
          structurePoint:
            "12月末に内閣が予算案を閣議決定し、1月召集の「通常国会」で審議・成立させるのが日本政治の年間メインサイクルです。税収増を成長投資に回す積極財政路線と、国債・金利上昇リスクのバランスが焦点になります。",
          lifeImpact:
            "燃料油や防災・子育て・戦略産業への補助金に直結する一方、国債増発への懸念が強まると住宅ローン金利や物価に波及します。",
          impactLevel: 3,
          relatedNodeIds: ["jp-budget", "jp-tax-cut", "life-prices", "jp-diet"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["当初予算", "補正予算", "閣議決定"],
          sources: ["政府発表・主要紙報道"],
        },
        {
          id: "2026-12-31-trade-truce",
          domain: "economy-trade",
          region: "国内×国際",
          title: "米中「通商休戦」を6カ月延長、一方USTRは日欧中向け新関税案を推進",
          summary:
            "米財務省と米通商代表部（USTR）は12月23日、中国との通商休戦期限を2027年7月10日まで6カ月延長することで合意しました。一方でUSTRは過剰生産能力への対抗として日本やEU、中国などを対象とした新たな追加関税案を進めており、来年1月の公聴会に向けて交渉が本格化しています。",
          structurePoint:
            "世界貿易の重心が「WTOの多国間ルール」から「米国主導の二国間関税交渉」へシフトしています。米中全面衝突は先送りしつつも、同盟国にも対米投資や市場調整を求める圧力が強まっています。",
          lifeImpact:
            "日本の自動車・製造業の輸出収益や賃上げ余力に影響し、サプライチェーン再編を通じて日用品や家電の価格にも跳ね返ります。",
          impactLevel: 3,
          relatedNodeIds: ["us-tariff", "wto-rules", "jp-export", "eu-strategy", "life-prices"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["USTR", "WTO", "経済安全保障"],
          sources: ["JETRO・ロイター・主要紙報道"],
        },
        {
          id: "2026-12-31-global-order",
          domain: "world-governance",
          region: "国際",
          title: "米国の対キューバ軍事行動・中東連携再編で問われる国連の統治力",
          summary:
            "12月下旬、トランプ米政権が経済制裁に続きキューバへの軍事行動に踏み切り、国連や各国から国際法秩序を揺るがすとの強い懸念が噴出しました。中東でも米・イスラエルが対イラン連携を再確認する一方、サウジアラビアとカタールが独自の防衛条約を結ぶなど勢力図の再編が進んでいます。",
          structurePoint:
            "国連安全保障理事会は米露中英仏の5カ国が「拒否権」を持つ構造のため、大国が単独行動に出ると国連決議が機能しにくくなります。その結果、地域ごとの独自同盟やエネルギー防衛網の構築が加速しています。",
          lifeImpact:
            "中東（ホルムズ海峡）や中南米の緊張が高まると、原油・LNGの輸送コストや電気・ガス代、ガソリン価格の上昇につながります。",
          impactLevel: 3,
          relatedNodeIds: ["un-sc", "mideast-energy", "us-foreign", "life-prices"],
          relatedStoryId: "story-global-order",
          keyTerms: ["国連安保理・拒否権", "多国間主義", "ホルムズ海峡"],
          sources: ["毎日新聞・JETRO・CIGS分析"],
        },
      ],
      extraTopics: [
        {
          id: "2026-12-31-extra-jp-fraud",
          domain: "japan-politics",
          region: "国内",
          title: "国際電話悪用の特殊詐欺対策で緊急提言、固定電話の国際通話オプション化を検討",
          summary:
            "自民党の治安・テロ・サイバー犯罪対策本部が、国際電話番号を悪用した特殊詐欺の急増を受け、固定電話での国際通話利用を希望者のみとする「オプション化」などを求める緊急提言を高市首相へ申し入れました。",
          structurePoint:
            "与党の調査会や対策本部が提言をまとめて首相へ申し入れ、所管省庁（総務省・警察庁など）が法改正や通信事業者への要請へ落とし込むのが日本の政策立案の典型ルートです。",
          lifeImpact:
            "高齢者世帯を中心に被害が深刻な詐欺電話を通信インフラ側でブロックする仕組みづくりとして、身近な生活の安全に直結します。",
          impactLevel: 2,
          relatedNodeIds: ["jp-diet", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["議員提言", "サイバー治安対策"],
          sources: ["自民党発表・国内報道"],
        },
        {
          id: "2026-12-31-extra-mix-bousai",
          domain: "daily-life",
          region: "国内×国際",
          title: "2026年度第2次補正予算14.1兆円と防災庁発足準備、燃料高・災害への備え強化",
          summary:
            "2027年度当初予算案と一体で閣議決定された2026年度第2次補正予算案（約14.1兆円）では、燃料油価格の激変緩和対策の継続に加え、防災庁の発足に向けた体制整備や災害復旧費が計上されました。",
          structurePoint:
            "海外のエネルギー高騰（中東リスク・円安）による国内ガソリン高を政府の補助金で抑える構造が長期化しており、補正予算の規模拡大につながっています。",
          lifeImpact:
            "ガソリン・灯油価格の急騰を和らげるほか、地震・豪雨など大規模災害時の国の司令塔強化につながります。",
          impactLevel: 2,
          relatedNodeIds: ["jp-budget", "mideast-energy", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["防災庁", "激変緩和対策"],
          sources: ["政府発表・nippon.com"],
        },
        {
          id: "2026-12-31-extra-world-gulf",
          domain: "security",
          region: "国際",
          title: "サウジアラビアとカタールが防衛条約を締結、中東湾岸で進む「地域自立」",
          summary:
            "12月初頭にサウジアラビアとカタールが防衛条約を締結するなど、中東湾岸諸国が米国など特定大国への全面依存から脱却し、地域内での安全保障枠組みを独自に築く動きが加速しています。",
          structurePoint:
            "米国の外交方針が政権ごとに大きく振れる不確実性を背景に、中東・アジア・欧州の各地で「多極化時代の地域防衛ブロック」を再編する動きが広がっています。",
          lifeImpact:
            "日本が原油の多くを依存する湾岸産油国の安定やエネルギー外交のパートナー選びに中長期的な影響を与えます。",
          impactLevel: 2,
          relatedNodeIds: ["mideast-energy", "us-foreign", "un-sc"],
          relatedStoryId: "story-global-order",
          keyTerms: ["湾岸諸国", "多極化"],
          sources: ["CIGS分析・国際報道"],
        },
      ],
      wordOfTheDay: {
        id: "term-ustr",
        term: "USTR（米通商代表部）",
        reading: "ユーエスティーアール",
        domain: "economy-trade",
        shortDef: "アメリカ大統領直属の貿易交渉・関税政策を仕切る機関。",
        detail:
          "米国の貿易ルールや追加関税の発動、他国との通商交渉の実務を担当します。大統領の意向を直接実行するため、日本やEU・中国への関税ニュースで必ず登場する重要プレイヤーです。",
        addedDate: "2026-12-31",
      },
    },
    {
      date: "2026-12-30",
      headline: "第222回臨時国会が閉幕：食料品の消費税減税法と衆院定数削減法が成立",
      readMinutes: 2,
      generatedBy: "seed",
      updatedAt: "2026-12-30T21:00:00+09:00",
      topics: [
        {
          id: "2026-12-30-jp-tax",
          domain: "japan-politics",
          region: "国内",
          title: "食料品の消費税率8%→1%への時限引き下げ法案が成立",
          summary:
            "12月23日に閉幕した第222回臨時国会で、2027年4月から2年間限定で食料品の消費税率を8%から1%へ引き下げる法案が成立しました。1989年の消費税導入以来初の引き下げで、中低所得者には残る1%分を現金給付して実質負担ゼロを目指します。",
          structurePoint:
            "消費税は社会保障の安定財源と位置づけられてきたため、時限減税による税収減を「好調な税収」や「他予算の見直し」でどう穴埋めするかが財務省・与野党の継続論点になります。",
          lifeImpact:
            "2027年4月からスーパーやコンビニの食料品（酒類・外食除く）の支払いが約7%下がり、家計の食費負担が直接軽くなります。",
          impactLevel: 3,
          relatedNodeIds: ["jp-tax-cut", "jp-diet", "jp-budget", "life-prices"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["軽減税率", "臨時国会"],
          sources: ["policynews.jp・nippon.com"],
        },
        {
          id: "2026-12-30-jp-seats",
          domain: "japan-politics",
          region: "国内",
          title: "衆院比例代表を31議席削減する議員定数削減法が成立、野党再編も加速",
          summary:
            "臨時国会では衆議院の比例代表を31削減する選挙制度改革法が与党と一部野党の賛成で成立しました。また政治資金問題による文科相辞任や、野党側の「中道改革連合」解散など、年明けの通常国会・統一地方選に向けて政界の構図が揺れ動いています。",
          structurePoint:
            "「小選挙区（1位だけ当選）」に対し「比例代表（得票率に応じて配分）」は少数政党の声が届きやすい仕組みです。比例削減は政党の勢力図と連立の組み方を大きく変えます。",
          lifeImpact:
            "次の国政選挙でどの政党が議席を取りやすいかが変わるため、子育て・減税・年金など生活政策の優先順位に影響します。",
          impactLevel: 2,
          relatedNodeIds: ["jp-diet", "jp-budget"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["比例代表制", "通常国会"],
          sources: ["主要報道・各党発表"],
        },
        {
          id: "2026-12-30-us-midterm",
          domain: "world-governance",
          region: "国際",
          title: "米中間選挙後の「ねじれ議会」とEUの独自バランス外交",
          summary:
            "11月の米中間選挙で野党・民主党が勝利したことを受け、米議会とトランプ政権の対立が強まっています。一方、EUは米国の保護主義に対して一枚岩ではなく、EV分野などで中国との個別協定を探る動きも見せています。",
          structurePoint:
            "米国は大統領と議会が別々に選ばれる「厳格な三権分立」。ねじれ状態では法律が通りにくくなり、大統領令で動かせる関税や外交への傾斜が強まりやすいのが構造的特徴です。",
          lifeImpact:
            "為替（ドル円）の変動や、欧州の環境・AI規制（ブリュッセル効果）を通じて日本企業のルール対応や投資環境に影響します。",
          impactLevel: 2,
          relatedNodeIds: ["us-foreign", "us-tariff", "eu-strategy"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["ねじれ議会", "ブリュッセル効果"],
          sources: ["国際情勢分析・主要紙"],
        },
      ],
      extraTopics: [
        {
          id: "2026-12-30-extra-jp-minister",
          domain: "japan-politics",
          region: "国内",
          title: "関文科相が政治資金パーティー問題で辞任、後任に高階恵美子氏——通常国会でも追及へ",
          summary:
            "政治資金パーティーを巡る問題で野党から追及を受けていた関文部科学大臣が12月下旬に辞任し、後任に高階恵美子氏が起用されました。高市首相は任命責任を重く受け止めると述べており、野党側は年明けの通常国会でも追及を続ける構えです。",
          structurePoint:
            "閣僚の辞任は政権の支持率や国会審議の日程に直結します。特に少数与党の国会では、スキャンダル追及によって予算案や重要法案の審議が遅れるリスクが高まります。",
          lifeImpact:
            "予算審議が滞ると4月からの物価対策や教育・子育て関連施策のスタート時期に影響する可能性があります。",
          impactLevel: 2,
          relatedNodeIds: ["jp-diet", "jp-budget"],
          relatedStoryId: "story-jp-fiscal",
          keyTerms: ["任命責任", "政治資金パーティー"],
          sources: ["国内報道"],
        },
        {
          id: "2026-12-30-extra-mix-byd",
          domain: "economy-trade",
          region: "国内×国際",
          title: "中国EV大手BYDの2026年販売が460万台、海外販売8割増で米欧日の競争激化",
          summary:
            "中国EV最大手BYDの2026年の新車販売台数が約460万台と6年連続増加しました。国内需要の鈍化を海外市場（約8割増）で補う輸出攻勢が鮮明となり、米欧の関税障壁や東南アジアでの日本車との競争が激化しています。",
          structurePoint:
            "中国企業の強力な輸出拡大は、米国USTRが警戒する「過剰生産能力」問題やEUのEV関税・個別協定交渉の直接の火種になっています。",
          lifeImpact:
            "日本の自動車産業の海外シェアや国内工場の雇用・賃上げ、さらに国内のEV価格競争に影響します。",
          impactLevel: 2,
          relatedNodeIds: ["us-tariff", "eu-strategy", "jp-export"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["過剰生産能力", "EV関税"],
          sources: ["経済報道"],
        },
        {
          id: "2026-12-30-extra-world-agoa",
          domain: "world-governance",
          region: "国際",
          title: "米国がアフリカ無税貿易優遇（AGOA）から南アフリカとルワンダを除外へ",
          summary:
            "トランプ米政権は、サブサハラ・アフリカ向けの無税貿易優遇プログラム（AGOA）から南アフリカとルワンダを除外する大統領令に署名しました（2027年1月1日発効）。外交・人権や対中露姿勢への不満が背景とみられます。",
          structurePoint:
            "途上国向けの関税優遇措置を外交・安保のテコとして使う動きが強まっており、グローバルサウス諸国が中国やEUへ接近する要因にもなっています。",
          lifeImpact:
            "南アフリカはプラチナなど自動車触媒向けレアメタルの主要産出国のため、貿易関係の悪化は資源調達リスクにつながります。",
          impactLevel: 2,
          relatedNodeIds: ["us-tariff", "us-foreign", "wto-rules"],
          relatedStoryId: "story-trade-realignment",
          keyTerms: ["AGOA", "グローバルサウス"],
          sources: ["ロイター・CNBC Africa"],
        },
      ],
      wordOfTheDay: {
        id: "term-budget",
        term: "当初予算と補正予算",
        reading: "とうしょよさんとほせいよさん",
        domain: "japan-politics",
        shortDef: "1年間の基本設計図が当初予算、途中の緊急追加が補正予算。",
        detail:
          "日本政府は毎年12月末に翌年度の「当初予算案」を閣議決定し、1〜3月の通常国会で成立させます。災害や急な物価高など予測外の事態に対応する追加予算が「補正予算」です。",
        addedDate: "2026-12-30",
      },
    },
  ],
  graph: {
    nodes: [
      {
        id: "us-tariff",
        label: "米国関税・USTR",
        domain: "economy-trade",
        region: "国際",
        summary: "米国の追加関税案と米中通商休戦延長のせめぎ合い",
        mechanism: "米国第一主義のもと、過剰生産能力対策や対米投資を盾に日欧中へ通商圧力をかける動き。",
        x: 135,
        y: 115,
      },
      {
        id: "wto-rules",
        label: "WTO・自由貿易秩序",
        domain: "world-governance",
        region: "国際",
        summary: "多国間の関税・貿易ルールを監視する国際機関",
        mechanism: "大国の保護主義や二国間ディールが増えるほど、WTOの紛争解決機能が揺らぎやすくなる。",
        x: 410,
        y: 80,
      },
      {
        id: "eu-strategy",
        label: "EU独自戦略・規制",
        domain: "world-governance",
        region: "国際",
        summary: "米中のはざまでEV協定やAI・環境規制を主導",
        mechanism: "巨大単一市場のルール（ブリュッセル効果）で世界基準を作りつつ、米中双方と実利バランスを模索。",
        x: 710,
        y: 95,
      },
      {
        id: "us-foreign",
        label: "米国単独外交・安保",
        domain: "security",
        region: "国際",
        summary: "キューバへの軍事行動や対イラン強硬姿勢",
        mechanism: "中間選挙後の議会ねじれもあり、大統領権限が大きい外交・安保分野で強硬策が出やすい。",
        x: 135,
        y: 385,
      },
      {
        id: "un-sc",
        label: "国連安保理・国際法",
        domain: "world-governance",
        region: "国際",
        summary: "平和維持の最高機関だが常任理事国の拒否権が壁",
        mechanism: "米露中英仏の1カ国でも反対すると決議が止まるため、大国関与の紛争では統治力が問われる。",
        x: 415,
        y: 455,
      },
      {
        id: "mideast-energy",
        label: "中東再編・エネルギー",
        domain: "tech-energy",
        region: "国際",
        summary: "米・イスラエル連携と湾岸諸国の独自防衛条約",
        mechanism: "ホルムズ海峡の安全と産油国の勢力図が、原油・LNGの調達コストを左右する。",
        x: 420,
        y: 285,
      },
      {
        id: "jp-export",
        label: "日本企業・輸出産業",
        domain: "economy-trade",
        region: "国内",
        summary: "自動車・製造業の対米輸出とサプライチェーン再編",
        mechanism: "関税や為替の変化が企業業績・法人税収・従業員の賃上げ余力に直結する。",
        x: 645,
        y: 225,
      },
      {
        id: "jp-diet",
        label: "日本の国会・政党勢力",
        domain: "japan-politics",
        region: "国内",
        summary: "臨時国会閉幕・比例31削減・1月通常国会へ",
        mechanism: "法律と予算を最終決定する場。与党と野党の議席数・協力関係が政策スピードを決める。",
        x: 860,
        y: 220,
      },
      {
        id: "jp-budget",
        label: "2027年度予算(151.7兆円)",
        domain: "japan-politics",
        region: "国内",
        summary: "過去最大の積極財政・成長投資・防衛費",
        mechanism: "税収99.7兆円＋国債39.5兆円で編成。補助金・社会保障・金利動向を左右する国の財布。",
        x: 735,
        y: 360,
      },
      {
        id: "jp-tax-cut",
        label: "食料品の消費税減税(8→1%)",
        domain: "japan-politics",
        region: "国内",
        summary: "2027年4月から2年間限定・中低所得者給付付き",
        mechanism: "物価高の直接緩和策。財源確保と景気刺激のバランスが通常国会でも議論される。",
        x: 875,
        y: 455,
      },
      {
        id: "life-prices",
        label: "私たちの物価・金利・家計",
        domain: "daily-life",
        region: "生活・市場",
        summary: "食費・光熱費・ガソリン・賃金・住宅ローン金利",
        mechanism: "海外の関税やエネルギー価格と、国内の減税・予算・賃上げが最終的に合流するゴール地点。",
        x: 600,
        y: 480,
      },
    ],
    edges: [
      {
        id: "e1",
        from: "us-tariff",
        to: "wto-rules",
        label: "多国間ルールに圧力",
        strength: "strong",
        explanation: "米国主導の二国間関税交渉が増えることで、WTOの自由貿易原則が揺らいでいます。",
      },
      {
        id: "e2",
        from: "us-tariff",
        to: "jp-export",
        label: "輸出・対米投資に影響",
        strength: "strong",
        explanation: "USTRの新関税案は日本の製造業の収益や米国工場への投資判断に直接響きます。",
      },
      {
        id: "e3",
        from: "us-tariff",
        to: "eu-strategy",
        label: "欧州の独自路線を誘発",
        strength: "medium",
        explanation: "米国の保護主義に対し、EUは中国との個別分野協定など実利バランスを模索しています。",
      },
      {
        id: "e4",
        from: "jp-export",
        to: "jp-budget",
        label: "企業業績→税収99.7兆円",
        strength: "strong",
        explanation: "輸出企業を含む好調な企業業績が法人税収を押し上げ、大型予算の原資になっています。",
      },
      {
        id: "e5",
        from: "jp-diet",
        to: "jp-budget",
        label: "1月通常国会で審議",
        strength: "strong",
        explanation: "閣議決定された予算案は、年明けの通常国会での審議・議決を経て初めて執行されます。",
      },
      {
        id: "e6",
        from: "jp-diet",
        to: "jp-tax-cut",
        label: "臨時国会で可決成立",
        strength: "strong",
        explanation: "第222回臨時国会で食料品消費税1%への時限引き下げ法が成立しました。",
      },
      {
        id: "e7",
        from: "jp-budget",
        to: "life-prices",
        label: "補助金・国債金利に波及",
        strength: "strong",
        explanation: "燃料・防災支援が家計を助ける一方、国債増発観測は長期金利に影響します。",
      },
      {
        id: "e8",
        from: "jp-tax-cut",
        to: "life-prices",
        label: "食費の直接負担を軽減",
        strength: "strong",
        explanation: "2027年4月から食料品が実質1%（中低所得者は給付で実質0%）となり家計に直結します。",
      },
      {
        id: "e9",
        from: "us-foreign",
        to: "un-sc",
        label: "拒否権構造で機能不全懸念",
        strength: "strong",
        explanation: "大国の単独軍事行動に対し、国連安保理が実効的な歯止めをかけにくい構図が浮き彫りに。",
      },
      {
        id: "e10",
        from: "us-foreign",
        to: "mideast-energy",
        label: "対イラン連携・緊張",
        strength: "medium",
        explanation: "米・イスラエル連携強化と湾岸諸国の独自防衛条約が中東の安全保障環境を再編。",
      },
      {
        id: "e11",
        from: "mideast-energy",
        to: "life-prices",
        label: "原油・電気・ガス代へ波及",
        strength: "strong",
        explanation: "エネルギー輸送の要衝である中東情勢の緊張は、日本の光熱費・ガソリン代に直結します。",
      },
      {
        id: "e12",
        from: "eu-strategy",
        to: "jp-export",
        label: "環境・AI規制（国際基準）",
        strength: "medium",
        explanation: "EUのEV関税やAI規制は、グローバル展開する日本企業の製品仕様にも波及します。",
      },
    ],
  },
  storylines: [
    {
      id: "story-jp-fiscal",
      title: "日本の大型予算（151.7兆円）と食料品減税の行方",
      scope: "国内",
      domains: ["japan-politics", "daily-life"],
      summary: "物価高に苦しむ家計への直接支援（食料品減税）と、成長投資・防衛を盛り込んだ過去最大予算がどう動き出すかの流れ。",
      relatedNodeIds: ["jp-diet", "jp-budget", "jp-tax-cut", "life-prices"],
      steps: [
        {
          phase: "過去・背景",
          dateLabel: "2026年10月〜12月中旬",
          title: "第222回臨時国会で物価高対策と選挙制度改革を激論",
          detail: "長引く物価高を受け、消費税導入以来初となる食料品の時限減税や、衆院比例31削減をめぐり与野党が攻防。",
        },
        {
          phase: "いま（直近）",
          dateLabel: "2026年12月23日〜25日",
          title: "減税法・定数削減法が成立、続いて2027年度予算案151.7兆円を閣議決定",
          detail: "重要法案が成立して臨時国会が閉幕。直後に過去最大の当初予算案と補正予算案14.1兆円が決定。",
        },
        {
          phase: "今後の予定",
          dateLabel: "2027年1月21日〜4月",
          title: "1月21日通常国会召集へ → 第2次補正＆151.7兆円予算審議 → 4月食料品減税開始",
          detail: "社会保障40.8兆円・国債費34.6兆円の財源や少数与党下での野党協議が焦点。3月末までの予算成立と4月の減税スタートがヤマ場。",
        },
      ],
    },
    {
      id: "story-trade-realignment",
      title: "トランプ関税と米中・日欧の通商ルール再編",
      scope: "国内×国際",
      domains: ["economy-trade", "world-governance"],
      summary: "米国の追加関税圧力と米中休戦延長の狭間で、日本・EU・WTOの貿易体制がどう作り替えられているかの流れ。",
      relatedNodeIds: ["us-tariff", "wto-rules", "eu-strategy", "jp-export"],
      steps: [
        {
          phase: "過去・背景",
          dateLabel: "2026年11月",
          title: "米中間選挙で民主党勝利＆USTRが数十カ国向け新関税案を発表",
          detail: "議会がねじれる中でも、大統領権限が強い通商分野で「過剰生産能力」を理由にした追加関税案が打ち出された。",
        },
        {
          phase: "いま（直近）",
          dateLabel: "2026年12月23日〜2027年1月2日",
          title: "米中休戦延長の一方、1月1日に精製銅15%関税発動・カナダ自動車関税35%方針",
          detail: "通商拡大法232条による精製銅関税で資源市場が急騰。さらにカナダ自動車関税引き上げ方針に対しカナダが対抗措置を検討中。",
        },
        {
          phase: "今後の予定",
          dateLabel: "2027年1月〜7月",
          title: "1月のUSTR公聴会・北米関税交渉 → 7月10日の米中休戦期限へ",
          detail: "1月の公聴会で日本製品が対象に入るか、北米工場の自動車関税がどう着地するかが直近のヤマ場。2028年には精製銅関税30%予定。",
        },
      ],
    },
    {
      id: "story-global-order",
      title: "中東・中南米の緊張と揺らぐ国連・多国間秩序",
      scope: "国際",
      domains: ["world-governance", "security", "tech-energy"],
      summary: "大国の単独行動が強まるなかで、国連の限界と地域ごとの独自安全保障枠組みが広がる世界の構造変化。",
      relatedNodeIds: ["us-foreign", "un-sc", "mideast-energy", "life-prices"],
      steps: [
        {
          phase: "過去・背景",
          dateLabel: "2026年12月初旬〜中旬",
          title: "サウジ・カタール防衛条約＆米イスラエル首脳会談",
          detail: "中東では大国依存からの自立（湾岸諸国の防衛条約）と、米・イスラエルの対イラン連携強化が同時進行。",
        },
        {
          phase: "いま（直近）",
          dateLabel: "2026年12月31日〜2027年1月2日",
          title: "露ウ年末年始48時間一時停戦の一方、米・イスラエル軍がイラン攻撃を開始",
          detail: "ウクライナ戦線では捕虜交換と並行して違反の応酬が続き、中東ではイラン攻撃で邦人保護指示が出るなど緊張が急上昇。",
        },
        {
          phase: "今後の予定",
          dateLabel: "2027年1月6日〜以降",
          title: "1月6〜8日のロシア正教クリスマス停戦計画と、イラン攻撃・原油輸送の行方",
          detail: "中東のホルムズ海峡の安全とエネルギー価格への波及、ウクライナ停戦が本格和平へ進むかが新年の最大の焦点。",
        },
      ],
    },
  ],
  glossary: [
    {
      id: "term-minority-gov",
      term: "少数与党（しょうすうよとう）",
      reading: "しょうすうよとう",
      domain: "japan-politics",
      shortDef: "政権を握る与党の議席が衆議院の過半数に満たない状態。",
      detail:
        "予算案や法律を通すには過半数の賛成が必要なため、少数与党では与党だけで決められず、野党と政策ごとに交渉・妥協（部分連合）しながら国会を運営することになります。",
      addedDate: "2027-01-02",
    },
    {
      id: "term-section-232",
      term: "通商拡大法232条（つうしょうかくだいほう232じょう）",
      reading: "つうしょうかくだいほう232じょう",
      domain: "economy-trade",
      shortDef: "米国が「国家安全保障上の脅威」を理由に、大統領判断で関税を課せる条項。",
      detail:
        "1962年制定の米国法。通常は議会承認やWTOルールに沿う手続きが必要ですが、232条は米商務省の調査を経て大統領が単独で発動できるため、鉄鋼・アルミ・今回の精製銅など重要物資の保護主義的な切り札として使われます。",
      addedDate: "2027-01-01",
    },
    {
      id: "term-rule-of-law",
      term: "法の支配（ほうのしはい）",
      reading: "ほうのしはい",
      domain: "world-governance",
      shortDef: "力や権力者の気分ではなく、共通の法・ルールに従って統治・解決する原則。",
      detail:
        "国際政治では「大国が武力や一方的圧力で国境や貿易ルールを変えてはいけない」という基本原則を指し、国連憲章やWTOの根幹となる考え方です。",
      addedDate: "2027-01-01",
    },
    {
      id: "term-ustr",
      term: "USTR（米通商代表部）",
      reading: "ユーエスティーアール",
      domain: "economy-trade",
      shortDef: "アメリカ大統領直属の貿易交渉・関税政策を仕切る機関。",
      detail:
        "米国の貿易ルールや追加関税の発動、他国との通商交渉の実務を担当します。大統領の意向を直接実行するため、日本やEU・中国への関税ニュースで必ず登場します。",
      addedDate: "2026-12-31",
    },
    {
      id: "term-budget",
      term: "当初予算と補正予算",
      reading: "とうしょよさんとほせいよさん",
      domain: "japan-politics",
      shortDef: "1年間の基本設計図が当初予算、途中の緊急追加が補正予算。",
      detail:
        "毎年12月末に翌年度の当初予算案が閣議決定され、1〜3月の通常国会で成立します。災害や急な物価高対策など年度途中の追加が補正予算です。",
      addedDate: "2026-12-30",
    },
    {
      id: "term-cabinet-decision",
      term: "閣議決定",
      reading: "かくぎけってい",
      domain: "japan-politics",
      shortDef: "首相と全大臣が一致して政府の正式方針を決める手続き。",
      detail:
        "予算案や法律案を国会へ提出する前に内閣としての意思を統一します。全会一致が原則で、これを通過すると国会審議のステージに進みます。",
      addedDate: "2026-12-31",
    },
    {
      id: "term-unsc-veto",
      term: "国連安保理・拒否権",
      reading: "こくれんあんぽり・きょひけん",
      domain: "world-governance",
      shortDef: "米英仏露中の5カ国のうち1カ国でも反対すると決議が否決される特権。",
      detail:
        "国際平和を維持する最強の決議権を持つ安保理ですが、常任理事国自身が絡む問題では拒否権が使われ、決議が通らない「機能不全」が起きやすい構造です。",
      addedDate: "2026-12-31",
    },
    {
      id: "term-wto",
      term: "WTO（世界貿易機関）",
      reading: "ダブリューティーオー",
      domain: "economy-trade",
      shortDef: "関税を引き下げ、公正な自由貿易ルールを監視する国際機関。",
      detail:
        "国同士の貿易摩擦を裁判のように裁く役割を持ちますが、近年は大国の保護主義や上級委員会の機能停止によりルール維持が難しくなっています。",
      addedDate: "2026-12-31",
    },
    {
      id: "term-divided-congress",
      term: "ねじれ議会（米国）",
      reading: "ねじれぎかい",
      domain: "world-governance",
      shortDef: "大統領の所属政党と、議会の多数派政党が異なる状態。",
      detail:
        "米国では2年ごとの中間選挙で起きやすく、国内の大型法案が通りにくくなる一方、大統領令で動かせる関税や外交への依存が強まる傾向があります。",
      addedDate: "2026-12-30",
    },
    {
      id: "term-brussels-effect",
      term: "ブリュッセル効果",
      reading: "ブリュッセルこうか",
      domain: "world-governance",
      shortDef: "EUの厳しいルールが事実上の世界標準になる現象。",
      detail:
        "個人情報保護（GDPR）やAI規制法、環境規制など、巨大なEU市場で商売を続けたい日米企業がEU基準に合わせることで、世界全体のルールが変わる力を指します。",
      addedDate: "2026-12-30",
    },
    {
      id: "term-proportional",
      term: "比例代表制",
      reading: "ひれいだいひょうせい",
      domain: "japan-politics",
      shortDef: "政党ごとの得票率に応じて議席を配分する選挙方式。",
      detail:
        "1位だけが当選する小選挙区と違い、中小政党や多様な意見が議席を得やすいのが特徴。定数削減は少数政党の生き残りや連立構図に大きく影響します。",
      addedDate: "2026-12-30",
    },
  ],
  foundations: [
    {
      id: "f-jp-politics",
      category: "日本政治の型",
      title: "お金（予算）とルール（法律）が決まる流れ",
      oneLiner: "「官僚が原案 → 内閣が閣議決定 → 国会が審議・可決」が基本ルート。",
      bullets: [
        "1月〜6月の通常国会が本番（新年度予算案を3月末までに通す）",
        "予算・条約・首相指名は「衆議院の優越」があるため衆院の過半数がカギ",
        "財務省（予算）、経産省（産業）、外務省（外交）など省庁の立場を見ると対立軸が見える",
      ],
    },
    {
      id: "f-world-gov",
      category: "世界行政の型",
      title: "世界政府はない：「国際機関 × 大国」で動く",
      oneLiner: "国連・WTO・IMFなどの国際ルールと、米中欧の力関係の掛け算で決まる。",
      bullets: [
        "国連安保理＝平和と制裁（ただし米英仏露中の拒否権で止まりやすい）",
        "G7＝先進国の価値観協調 ／ G20＝中国・インド含む世界経済の調整",
        "EU＝独自の法律と単一市場を持ち、AIや環境規制で世界標準を作る",
      ],
    },
    {
      id: "f-3-lenses",
      category: "読み解く3視点",
      title: "ニュースを見なくても理解できる3つの質問",
      oneLiner: "1分要約を読むとき、次の3つだけ当てはめると知識が勝手につながる。",
      bullets: [
        "① 誰と誰の利益がぶつかっているか？（例：家計の減税 vs 財源を守る財務省）",
        "② どのルール・お金が変わるか？（税率・関税・補助金・議席数）",
        "③ 自分の生活にどう跳ね返るか？（食費・光熱費・金利・賃金）",
      ],
    },
  ],
};
