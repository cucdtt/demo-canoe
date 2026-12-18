/* Content for the flow viewer. Edit this file only — viewer/ renders it.
 *
 * Source: Canoe_アプリ要件_20261208.xlsx (sheets 要件 / 起動時 / 録音 / 転送 / 設定).
 * Japanese text is copied from the sheet as written; en is our translation.
 *
 * Any text field is a plain string or { ja, en } (missing en falls back to ja).
 *
 * built           page files in redesign/ that exist; a screen whose page is not listed shows "画面未作成"
 * section.linear  false → screens are separate states, drawn without arrows
 * screen.id       ID as written in the sheet (not unique: several "08", "10", "13")
 * screen.next     label on the arrow to the following screen (the sheet's green arrow text)
 * screen.branches other transitions written on the sheet for this screen
 * screen.page     the redesigned screen shown in the phone: a page in redesign/ (state via ?s= etc.)
 * screen.notes    ids of requirement entries below
 */
window.CANOE = {
  app: {
    mark: "C",
    logo: "redesign/assets/app-icon-180.png",
    name: "Canoe app",
    subtitle: { ja: "アプリ要件 · 2026-12-08", en: "App requirements · 2026-12-08" },
    breadcrumb: [
      { ja: "Canoe アプリ", en: "Canoe app" },
      { ja: "画面遷移図", en: "Screen flow" },
    ],
  },

  // Batch 1 (style trial): launch flow
  built: ["00.html","01.html","02.html","03.html","04.html","05.html","08.html","08b.html","09done.html","10.html","10a.html","10d.html","10f.html","10g.html","11.html","11b.html","11c.html","12.html","12b.html"],

  // ── Requirements (sheet 要件) ──────────────────────────
  noteCategories: [
    { id: "dev", title: { ja: "開発条件", en: "Development conditions" } },
    { id: "all", title: { ja: "全体", en: "General" } },
    { id: "rec", title: { ja: "録音機能", en: "Recording" } },
    { id: "tx", title: { ja: "転送機能", en: "Transfer" } },
    { id: "set", title: { ja: "設定", en: "Settings" } },
  ],
  notes: [
    { id: "dev", category: "dev", title: { ja: "開発条件", en: "Development conditions" },
      body: { ja: "対応OS：Android12-17 / iOS16-27\nフレームワーク：Flutter",
              en: "Supported OS: Android 12–17 / iOS 16–27\nFramework: Flutter" } },
    { id: "design", category: "all", title: { ja: "デザイン要望", en: "Design requests" },
      body: { ja: "絵本の雰囲気や世界観にアプリのデザインも合わせる。\nカラーについて、ベースは紺色、アクセントは金、ボタンは絵本の操作ボタンの木の質感に合わせる。\nどの画面にも絵本の雰囲気や世界観を感じられる装飾（以下のパーツなど）を入れて欲しい。\n－絵本の表紙や背表紙の「箔押しのラインデザイン」（素材提供可）\n－箱デザインの「箔押し部分の飾り」「側面の唐草模様のエンボス」（素材提供可）\n誰でも簡単に操作できるようにする。",
              en: "Match the app's design to the picture book's mood and world.\nColours: navy base, gold accents; buttons should match the wood texture of the book's control buttons.\nEvery screen should have decoration that evokes the book's mood and world (such as the parts below).\n– The “foil-stamped line design” on the book's cover and spine (assets can be provided)\n– The box design's “foil-stamped ornaments” and “embossed arabesque pattern on the sides” (assets can be provided)\nMake it easy for anyone to use." } },
    { id: "bookdata", category: "all", title: { ja: "絵本毎のデータ", en: "Data per book" },
      body: { ja: "絵本の表紙画像/タイトル名\nBGMの楽曲データ/楽曲名\n各ページのイラスト\n各シナリオ毎の朗読テキスト/録音データ",
              en: "Book cover image / title\nBGM music data / song titles\nIllustration for each page\nNarration text / recordings for each scenario" } },
    { id: "guide", category: "all", title: { ja: "ガイド", en: "Guide" },
      body: { ja: "アプリの使い方などを詳しめに表示し、アクセス権限の許可などもできるだけ簡単に誘導して行えるようにする。",
              en: "Show how to use the app in some detail, and guide users through granting permissions as simply as possible." } },
    { id: "features", category: "all", title: { ja: "機能一覧", en: "Feature list" },
      body: { ja: "録音機能：絵本選択、各シナリオの録音（救数パターン録音可）\n転送機能：スマートフォンアプリから絵本へのデータ転送（BLE転送）\n設定：録音データ削除、アプリ情報表示",
              en: "Recording: choose a book, record each scenario (multiple recordings possible)\nTransfer: send data from the smartphone app to the book (BLE transfer)\nSettings: delete recordings, show app information" } },
    { id: "rec", category: "rec", title: { ja: "概要", en: "Overview" },
      body: { ja: "各シナリオの朗読音声を録音/再生する。\n１つだけでなく、録音に録音名をつけ、複数パターンの録音ができるようにする。\n１録音ではなくシナリオ毎に録音時間に制限を設け、録音の残り時間がわかるようにする。（オーバーしたら録り直しを案内）",
              en: "Record and play back the narration for each scenario.\nNot just one: give each recording a name, so multiple recordings can be made.\nSet a recording time limit per scenario (not per recording) and show the time left. (If it goes over, guide the user to re-record.)" } },
    { id: "s1", category: "rec", title: { ja: "シナリオ１", en: "Scenario 1" },
      body: { ja: "朗読形式のシナリオ\nタイトルコール1ファイル+ ページ毎の朗読13ファイル\nシナリオ１の録音時間制限：10分（仮）",
              en: "Read-aloud scenario\n1 title-call file + 13 narration files, one per page\nScenario 1 recording time limit: 10 min (provisional)" } },
    { id: "s2", category: "rec", title: { ja: "シナリオ２", en: "Scenario 2" },
      body: { ja: "質問/回答の対話形式のシナリオ\nタイトルコール1ファイル+ ページ毎の朗読13ファイル\nシナリオ１の録音時間制限：10分（仮）\n朗読は質問者13ファイルと回答者13ファイルを別々で録音できるようにする。",
              en: "Question/answer dialogue scenario\n1 title-call file + 13 narration files, one per page\nScenario 1 recording time limit: 10 min (provisional)\nThe 13 questioner files and 13 answerer files can be recorded separately." } },
    { id: "tx", category: "tx", title: { ja: "概要", en: "Overview" },
      body: { ja: "シナリオ１/シナリオ２/BGMを選択して、絵本へ転送する。\n録音データはMP3へ変換し、シナリオ２はさらに質問者と回答者ファイルをマージする。（ファイル間の秒数は0秒）\nBGMはアプリに最大10曲内蔵する。\n録音したシナリオ音声とBGMを合わせて試聴し、BGMを選択できるようにする。",
              en: "Choose Scenario 1 / Scenario 2 / BGM and send them to the book.\nRecordings are converted to MP3; for Scenario 2 the questioner and answerer files are also merged (0 s between files).\nThe app includes up to 10 BGM tracks.\nUsers can preview the recorded scenario audio together with the BGM to choose the BGM." } },
    { id: "ble", category: "tx", title: { ja: "通信方式", en: "Connection" },
      body: { ja: "Bluetooth LE、ペアリングコードあり（スマホ側でペアリングコードを入力）",
              en: "Bluetooth LE with a pairing code (entered on the phone)" } },
    { id: "files", category: "tx", title: { ja: "転送ファイル", en: "Files sent" },
      body: { ja: "シナリオ１：タイトルコール(1_00.mp3)+ ページ毎の朗読(1_01~13.mp3)　※計14ファイル\nシナリオ２：タイトルコール(2_00.mp3)+ ページ毎の朗読(2_01~13.mp3)　※計14ファイル\nBGM：song.mp3\nファイル名はアプリの画面には表示しない。",
              en: "Scenario 1: title call (1_00.mp3) + narration per page (1_01~13.mp3)  *14 files in total\nScenario 2: title call (2_00.mp3) + narration per page (2_01~13.mp3)  *14 files in total\nBGM: song.mp3\nFile names are not shown in the app." } },
    { id: "delete", category: "set", title: { ja: "データ削除", en: "Data deletion" },
      body: { ja: "録音データの削除機能", en: "Delete recordings" } },
    { id: "appinfo", category: "set", title: { ja: "アプリ情報", en: "App information" },
      body: { ja: "プライバシーポリシーリンク\nライセンス表示\nアプリバージョン表示",
              en: "Privacy policy link\nLicense information\nApp version" } },
  ],

  // ── Flows (sheets 起動時 / 録音 / 転送 / 設定) ───────────
  groups: [
    {
      id: "launch",
      title: { ja: "起動時", en: "Launch" },
      flows: [{
        id: "launch",
        title: { ja: "起動時（初回起動・2回目以降）", en: "Launch (first launch / later launches)" },
        legend: { ja: "緑の矢印のそばの文字が、次の画面へ進む操作・条件です。", en: "The text next to a green arrow is the action or condition that leads to the next screen." },
        sections: [
          {
            title: { ja: "初回起動", en: "First launch" },
            screens: [
              { id: "00", title: { ja: "スプラッシュ", en: "Splash" }, page: "00.html",
                next: { ja: "初回起動", en: "First launch" },
                branches: [{ ja: "2回目以降の起動", en: "Second launch onwards" }] },
              { id: "01", title: { ja: "ようこそ", en: "Welcome" }, page: "01.html",
                next: { ja: "次へ", en: "Next" } },
              { id: "02", title: { ja: "マイク許可の案内", en: "Microphone permission guide" }, page: "02.html",
                next: { ja: "マイクを許可する", en: "Allow microphone" },
                branches: [{ ja: "‹ で01に戻る", en: "‹ returns to 01" }], notes: ["guide"] },
              { id: "02b", title: { ja: "マイクの許可（OS）", en: "Microphone permission (OS)" }, page: "02.html?s=os",
                next: { ja: "許可", en: "Allow" },
                branches: [{ ja: "許可しない → 02c", en: "Don't Allow → 02c" }] },
              { id: "03", title: { ja: "絵本選択", en: "Choose a book" }, page: "03.html",
                next: { ja: "絵本を選ぶ", en: "Choose a book" }, notes: ["bookdata"] },
              { id: "04", title: { ja: "声を録音", en: "Record voice" }, page: "04.html",
                branches: [{ ja: "以降はタブバーで 録音／転送／設定を切り替え", en: "From here, the tab bar switches between recording / transfer / settings" }] },
            ],
          },
          {
            title: { ja: "マイク許可なし", en: "No microphone permission" },
            screens: [
              { id: "02c", title: { ja: "マイク許可なし", en: "No microphone permission" }, page: "02.html?s=denied",
                branches: [
                  { ja: "設定を開く → OSの設定アプリ（このアプリの設定画面）", en: "Open Settings → the OS Settings app (this app's page)" },
                  { ja: "あとで", en: "Later" },
                ] },
            ],
          },
        ],
      }],
    },

    {
      id: "rec",
      title: { ja: "録音", en: "Recording" },
      flows: [{
        id: "rec",
        title: { ja: "録音", en: "Recording" },
        legend: { ja: "緑の矢印のそばの文字が、次の画面へ進む操作・条件です。", en: "The text next to a green arrow is the action or condition that leads to the next screen." },
        sections: [
          {
            title: { ja: "シナリオ１の録音", en: "Recording Scenario 1" },
            screens: [
              { id: "04", title: { ja: "声を録音", en: "Record voice" }, page: "04.html",
                next: { ja: "シナリオ１／２の行", en: "Scenario 1 / 2 rows" },
                branches: [{ ja: "絵本を切り替える → 04b", en: "Switch book → 04b" }] },
              { id: "05", title: { ja: "録音パターン一覧", en: "Recordings list" }, page: "05.html",
                next: { ja: "新しいパターンを作る", en: "Make a new recording" },
                branches: [{ ja: "録音名の鉛筆 → 05c", en: "Pencil by the recording name → 05c" }], notes: ["rec"] },
              { id: "06", title: { ja: "新しく録音", en: "New recording" }, page: "05.html?sc=1&s=new", desc: { ja: "再デザイン：画面ではなく一覧の上のボトムシートに。シナリオは一覧のタブから引き継ぐので選び直し不要。", en: "Redesign: a bottom sheet over the list instead of a screen. The scenario comes from the list tab, so no need to pick it again." },
                next: { ja: "録音を始める（シナリオ１）", en: "Start recording (Scenario 1)" },
                branches: [{ ja: "シナリオ２を選択 → 06（シナリオ２）", en: "Choose Scenario 2 → 06 (Scenario 2)" }] },
              { id: "08", title: { ja: "録音（シナリオ１）", en: "Recording (Scenario 1)" }, page: "08.html",
                next: { ja: "録音をはじめる", en: "Start recording" },
                branches: [{ ja: "マイク未許可で「録音をはじめる」→ 08d", en: "“Start recording” without mic permission → 08d" }], notes: ["s1"] },
              { id: "08", title: { ja: "録音中", en: "Recording in progress" }, page: "08.html?s=recording",
                next: { ja: "読み終わったら止める", en: "Stop when you finish reading" },
                branches: [{ ja: "最大：シナリオ全体で30分", en: "Max: 30 min for the whole scenario" }] },
              { id: "08", title: { ja: "録音後（再生／撮り直し）", en: "After recording (play / retake)" }, page: "08.html?s=done",
                branches: [
                  { ja: "次のページへ → 次のページ（08）", en: "Next page → next page (08)" },
                  { ja: "再生 → 08 再生中", en: "Play → 08 Playing" },
                  { ja: "撮り直す → 08 撮り直しの確認", en: "Retake → 08 Retake confirmation" },
                  { ja: "最終ページまで録音 → 08 最終ページ", en: "Recorded to the last page → 08 Last page" },
                ] },
              { id: "08b", title: { ja: "録音完了", en: "Recording complete" }, page: "08b.html",
                next: { ja: "このまま絵本へ転送する", en: "Send to the book now" },
                branches: [{ ja: "あとで転送する → 05", en: "Send later → 05" }] },
              { id: "10i", title: { ja: "絵本へ転送（シナリオ１指定）", en: "Send to book (Scenario 1 preselected)" }, page: "10.html?pick=s1" },
            ],
          },
          {
            title: { ja: "シナリオ１の分岐・状態", en: "Scenario 1 branches and states" },
            linear: false,
            screens: [
              { id: "04b", title: { ja: "絵本の切り替え", en: "Switch book" }, page: "03.html?s=tab", desc: { ja: "再デザイン：タブバーの「絵本」タブ（03）に置き換え。", en: "Redesign: replaced by the Books tab (03) in the tab bar." },
                branches: [{ ja: "絵本をタップ → 04c", en: "Tap a book → 04c" }] },
              { id: "04c", title: { ja: "絵本の詳細", en: "Book details" }, page: "04.html",
                desc: { ja: "再デザイン：04に統合。表紙・ページ数・パターン数・ページ一覧を04で表示します。", en: "Redesign: merged into 04, which shows the cover, page count, recordings and page strip." },
                branches: [{ ja: "絵本をタップ → 04（この絵本に切り替え）", en: "Tap a book → 04 (switches to this book)" }] },
              { id: "05c", title: { ja: "録音名の変更", en: "Rename recording" }, page: "05.html?sc=1&s=rename", desc: { ja: "ボトムシートで名前を変更。", en: "Rename in a bottom sheet." } },
              { id: "06", title: { ja: "新しく録音（シナリオ２）", en: "New recording (Scenario 2)" }, page: "05.html?sc=2&s=new",
                branches: [
                  { ja: "録音を始める → 09a", en: "Start recording → 09a" },
                  { ja: "キャンセル → 05", en: "Cancel → 05" },
                ] },
              { id: "08d", title: { ja: "マイク許可なし（録音画面）", en: "No microphone permission (recording screen)" }, page: "08.html?s=nomic",
                branches: [{ ja: "設定を開く → OSの設定", en: "Open Settings → OS Settings" }] },
              { id: "08", title: { ja: "撮り直しの確認", en: "Retake confirmation" }, page: "08.html?s=reset",
                branches: [
                  { ja: "リセットする → 08（未録音に戻る）", en: "Reset → 08 (back to unrecorded)" },
                  { ja: "キャンセル → 08 録音後", en: "Cancel → 08 After recording" },
                ] },
              { id: "08", title: { ja: "録音時間の上限", en: "Time limit reached" }, page: "08.html?s=over", desc: { ja: "追加：要件「オーバーしたら録り直しを案内」に対応。文言は仮。", en: "Added for the requirement “if it goes over, guide the user to re-record”. Wording is provisional." } }, { id: "08", title: { ja: "再生中", en: "Playing" }, page: "08.html?s=playing",
                branches: [{ ja: "停止 → 08 録音後", en: "Stop → 08 After recording" }] },
              { id: "08", title: { ja: "最終ページ", en: "Last page" }, page: "08.html?p=13&s=done",
                branches: [{ ja: "録音を完了する → 08b", en: "Finish recording → 08b" }] },
            ],
          },
          {
            title: { ja: "シナリオ１（録音済み）", en: "Scenario 1 (recorded)" },
            screens: [
              { id: "05", title: { ja: "録音パターン一覧", en: "Recordings list" }, page: "05.html",
                next: { ja: "シナリオ１ 録音済みのカード", en: "Scenario 1 recorded card" } },
              { id: "08c", title: { ja: "録音済みの確認（シナリオ１）", en: "Check a recording (Scenario 1)" }, page: "08.html?m=mama",
                branches: [{ ja: "操作は08と同じ", en: "Same controls as 08" }] },
            ],
          },
          {
            title: { ja: "シナリオ２の録音", en: "Recording Scenario 2" },
            screens: [
              { id: "05", title: { ja: "録音パターン一覧（シナリオ２）", en: "Recordings list (Scenario 2)" }, page: "05.html?sc=2",
                next: { ja: "質問者パート", en: "Questioner part" },
                branches: [{ ja: "回答者パート › → 09", en: "Answerer part › → 09" }] },
              { id: "09a", title: { ja: "録音（質問者パート）", en: "Recording (questioner part)" }, page: "08.html?m=q",
                next: { ja: "13ページ 録音完了", en: "All 13 pages recorded" }, notes: ["s2"] },
              { id: "09a", title: { ja: "質問者パート録音完了", en: "Questioner part complete" }, page: "09done.html",
                next: { ja: "回答者パートの録音へ", en: "Record the answerer part" },
                branches: [{ ja: "録音パターン一覧へ戻る → 05", en: "Back to recordings → 05" }] },
              { id: "09", title: { ja: "録音（回答者パート）", en: "Recording (answerer part)" }, page: "08.html?m=a",
                next: { ja: "13ページ 録音完了", en: "All 13 pages recorded" } },
              { id: "09", title: { ja: "回答者パート録音完了", en: "Answerer part complete" }, page: "09done.html?part=a",
                next: { ja: "このまま絵本へ転送する", en: "Send to the book now" },
                branches: [{ ja: "あとで転送する → 05", en: "Send later → 05" }] },
              { id: "10j", title: { ja: "絵本へ転送（シナリオ２指定）", en: "Send to book (Scenario 2 preselected)" }, page: "10.html?pick=s2" },
            ],
          },
          {
            title: { ja: "シナリオ２（両パート録音済み）", en: "Scenario 2 (both parts recorded)" },
            screens: [
              { id: "05", title: { ja: "録音パターン一覧（シナリオ２）", en: "Recordings list (Scenario 2)" }, page: "05.html?sc=2",
                next: { ja: "シナリオ２ 録音済みの名前行", en: "Scenario 2 recorded name row" } },
              { id: "09b", title: { ja: "両パート一括（録音済み）", en: "Both parts (recorded)" }, page: "08.html?m=both",
                next: { ja: "このまま絵本へ転送する", en: "Send to the book now" },
                branches: [{ ja: "操作は08と同じ", en: "Same controls as 08" }] },
              { id: "10j", title: { ja: "絵本へ転送（シナリオ２指定）", en: "Send to book (Scenario 2 preselected)" }, page: "10.html?pick=s2" },
            ],
          },
          {
            title: { ja: "シナリオ２（録音途中）", en: "Scenario 2 (in progress)" },
            screens: [
              { id: "05", title: { ja: "録音パターン一覧（シナリオ２）", en: "Recordings list (Scenario 2)" }, page: "05.html?sc=2",
                next: { ja: "シナリオ２ 録音途中の名前行", en: "Scenario 2 in-progress name row" } },
              { id: "09c", title: { ja: "両パート一括（録音途中）", en: "Both parts (in progress)" }, page: "08.html?m=partial" },
            ],
          },
        ],
      }],
    },

    {
      id: "transfer",
      title: { ja: "転送", en: "Transfer" },
      flows: [{
        id: "transfer",
        title: { ja: "転送", en: "Transfer" },
        legend: { ja: "緑の矢印のそばの文字が、次の画面へ進む操作・条件です。", en: "The text next to a green arrow is the action or condition that leads to the next screen." },
        sections: [
          {
            title: { ja: "絵本へ転送", en: "Send to book" },
            screens: [
              { id: "10", title: { ja: "絵本へ転送", en: "Send to book" }, page: "10.html",
                next: { ja: "絵本と接続する", en: "Connect to the book" },
                branches: [
                  { ja: "BGMをタップ → 10 BGMの選択", en: "Tap BGM → 10 Choose BGM" },
                  { ja: "録音をタップ → 10 録音の選択", en: "Tap a recording → 10 Choose recording" },
                  { ja: "すべて「変更しない」→ 10 すべて「変更しない」", en: "All “Don't change” → 10 All “Don't change”" },
                ], notes: ["tx"] },
              { id: "10a", title: { ja: "ペアリング案内", en: "Pairing guide" }, page: "10a.html",
                next: { ja: "準備ができました", en: "I'm ready" },
                branches: [{ ja: "キャンセル → 10（10a〜10gで共通）", en: "Cancel → 10 (same for 10a–10g)" }] },
              { id: "10b", title: { ja: "Bluetoothの許可（OS）", en: "Bluetooth permission (OS)" }, page: "10a.html?s=os",
                next: { ja: "許可（BluetoothがOFF）", en: "Allow (Bluetooth is off)" },
                branches: [{ ja: "BluetoothがONなら10dへ", en: "If Bluetooth is on, go to 10d" }] },
              { id: "10c", title: { ja: "BluetoothがOFF", en: "Bluetooth is off" }, page: "10a.html?s=btoff",
                next: { ja: "設定を開く →ONにする", en: "Open Settings → turn it on" } },
              { id: "10d", title: { ja: "接続する絵本の選択（検索中）", en: "Choose the book to connect (searching)" }, page: "10d.html",
                next: { ja: "見つかった絵本を随時追加", en: "Books are added as they're found" } },
              { id: "10d", title: { ja: "接続する絵本の選択", en: "Choose the book to connect" }, page: "10d.html?s=found",
                next: { ja: "絵本を選ぶ（未ペアリング）", en: "Choose a book (not yet paired)" },
                branches: [{ ja: "ペアリング済みなら10fへ", en: "If already paired, go to 10f" }] },
              { id: "10e", title: { ja: "ペアリングの要求（OS）", en: "Pairing request (OS)" }, page: "10d.html?s=pair",
                next: { ja: "ペアリング", en: "Pair" },
                branches: [{ ja: "ペアリング失敗 → 10g", en: "Pairing failed → 10g" }], notes: ["ble"] },
              { id: "10f", title: { ja: "絵本と接続しました", en: "Connected to the book" }, page: "10f.html",
                next: { ja: "転送する", en: "Send" } },
              { id: "11", title: { ja: "転送中", en: "Transferring" }, page: "11.html",
                next: { ja: "転送完了", en: "Transfer complete" },
                branches: [
                  { ja: "接続が切れた → 11c", en: "Connection lost → 11c" },
                  { ja: "転送を中止 → 11 転送中止の確認", en: "Stop transfer → 11 Stop confirmation" },
                ], notes: ["files"] },
              { id: "11b", title: { ja: "転送完了", en: "Transfer complete" }, page: "11b.html",
                branches: [
                  { ja: "録音画面に戻る → 04", en: "Back to recording → 04" },
                  { ja: "続けて転送 → 10", en: "Send more → 10" },
                ] },
            ],
          },
          {
            title: { ja: "分岐・状態", en: "Branches and states" },
            linear: false,
            screens: [
              { id: "10", title: { ja: "BGMの選択", en: "Choose BGM" }, page: "10.html?open=0",
                branches: [{ ja: "▶で試聴、タップで選択", en: "▶ to preview, tap to choose" }] },
              { id: "10", title: { ja: "録音の選択", en: "Choose recording" }, page: "10.html?open=1" },
              { id: "10", title: { ja: "すべて「変更しない」", en: "All “Don't change”" }, page: "10.html?pick=none",
                branches: [{ ja: "「絵本と接続する」を押せない", en: "“Connect to the book” can't be pressed" }] },
              { id: "10g", title: { ja: "ペアリング失敗", en: "Pairing failed" }, page: "10g.html",
                branches: [{ ja: "もう一度ペアリングする → 10e", en: "Pair again → 10e" }] },
              { id: "11c", title: { ja: "転送失敗", en: "Transfer failed" }, page: "11c.html",
                branches: [{ ja: "もう一度転送する → 11", en: "Send again → 11" }] },
              { id: "11", title: { ja: "転送中止の確認", en: "Stop confirmation" }, page: "11.html?s=confirm",
                branches: [
                  { ja: "続ける → 11", en: "Keep going → 11" },
                  { ja: "中止する → 11 転送を中止しました", en: "Stop → 11 Transfer stopped" },
                ] },
              { id: "11", title: { ja: "転送を中止しました", en: "Transfer stopped" }, page: "11.html?s=stopped",
                branches: [
                  { ja: "転送画面に戻る → 10", en: "Back to Transfer → 10" },
                  { ja: "録音画面に戻る → 04", en: "Back to recording → 04" },
                ] },
            ],
          },
          {
            title: { ja: "録音画面から開いた場合", en: "When opened from a recording screen" },
            linear: false,
            screens: [
              { id: "10i", title: { ja: "絵本へ転送（シナリオ１指定）", en: "Send to book (Scenario 1 preselected)" }, page: "10.html?pick=s1",
                branches: [{ ja: "08bから開いた場合", en: "Opened from 08b" }] },
              { id: "10j", title: { ja: "絵本へ転送（シナリオ２指定）", en: "Send to book (Scenario 2 preselected)" }, page: "10.html?pick=s2",
                branches: [{ ja: "09・09bから開いた場合", en: "Opened from 09 / 09b" }] },
            ],
          },
        ],
      }],
    },

    {
      id: "settings",
      title: { ja: "設定", en: "Settings" },
      flows: [{
        id: "settings",
        title: { ja: "設定", en: "Settings" },
        legend: { ja: "緑の矢印のそばの文字が、次の画面へ進む操作・条件です。", en: "The text next to a green arrow is the action or condition that leads to the next screen." },
        sections: [
          {
            title: { ja: "録音データのリセット", en: "Reset recordings" },
            screens: [
              { id: "12", title: { ja: "設定", en: "Settings" }, page: "12.html",
                next: { ja: "録音データのリセット", en: "Reset recordings" },
                branches: [
                  { ja: "プライバシーポリシー → 外部ブラウザ", en: "Privacy policy → external browser" },
                  { ja: "ライセンス情報 → 12b", en: "Licenses → 12b" },
                ], notes: ["appinfo"] },
              { id: "13", title: { ja: "録音データのリセット", en: "Reset recordings" }, page: "12.html?s=reset",
                next: { ja: "削除する", en: "Delete" },
                branches: [
                  { ja: "キャンセル → 12", en: "Cancel → 12" },
                  { ja: "削除範囲を選択 → 13 アプリ内のすべて", en: "Choose what to delete → 13 Everything in the app" },
                ], notes: ["delete"] },
              { id: "13", title: { ja: "削除の確認", en: "Delete confirmation" }, page: "12.html?s=confirm",
                next: { ja: "削除する", en: "Delete" },
                branches: [{ ja: "キャンセル → 13", en: "Cancel → 13" }] },
              { id: "13", title: { ja: "削除しました", en: "Deleted" }, page: "12.html?s=deleted",
                next: { ja: "OK", en: "OK" } },
              { id: "12", title: { ja: "設定", en: "Settings" }, page: "12.html" },
            ],
          },
          {
            title: { ja: "その他", en: "Other" },
            linear: false,
            screens: [
              { id: "12b", title: { ja: "ライセンス情報", en: "Licenses" }, page: "12b.html",
                branches: [{ ja: "‹ で12に戻る", en: "‹ returns to 12" }] },
              { id: "13", title: { ja: "アプリ内のすべて", en: "Everything in the app" }, page: "12.html?s=reset&scope=all",
                branches: [{ ja: "「月明かり」の録音データすべて も同様に選択できる", en: "“All recordings for Moonlight” can be chosen the same way" }] },
            ],
          },
        ],
      }],
    },
  ],
};
