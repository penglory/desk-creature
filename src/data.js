const questionRows = [
  ['最近一周，早上打开电脑的第一件事是？', [
    ['先看群消息，确认今天有没有人找我', 'robot'],
    ['打开文档，假装已经在写了', 'tailor'],
    ['打开任务列表，等有人派活才开始动', 'npc', 'waiting-for-task'],
    ['盯着屏幕发呆，等第一口咖啡续命', 'malou', 'first-coffee'],
  ]],
  ['这几天开会时，你通常在做什么？', [
    ['全程静音，被点名才说话', 'npc', 'meeting-on-mute'],
    ['人在会议室，脑子在想午饭吃什么', 'plant', 'meeting-lunch'],
    ['一边听一边记，准备整理成周报素材', 'tailor', 'meeting-notes'],
    ['表面点头，实际在回私聊', 'submarine', 'meeting-private-chat'],
  ]],
  ['这几天有件事要交接，对方在群里说“同步一下”，你的第一反应是？', [
    ['先拖十分钟，等别人先回', 'robot', 'wait-for-first-reply'],
    ['立刻翻开好几个窗口，到处找能同步的进度', 'hamster', 'search-for-updates'],
    ['假装没看到，过一会儿再回', 'submarine'],
    ['回个表情包，表示我还活着', 'malou', 'sticker-reply'],
  ]],
  ['最近写周报时，你最像谁？', [
    ['裁缝，三行字能缝出三段话', 'tailor', 'expand-weekly-report'],
    ['考古学家，努力回忆这周干了啥', 'hamster'],
    ['复制粘贴工程师，改改上周的', 'malou'],
    ['打印机，卡在“下周计划”那一页', 'printer', 'next-week-plan'],
  ]],
  ['这几天下午三点，你在工位上是什么状态？', [
    ['键盘敲得飞起，但不知道在忙啥', 'hamster', 'typing-at-three'],
    ['屏幕亮着，人在茶水间', 'submarine', 'break-room'],
    ['像盆栽一样安静，光合作用中', 'plant', 'quiet-afternoon'],
    ['正在等一个“触发对话”的人', 'npc'],
  ]],
  ['这几天收到同事发来的“在吗”，你会？', [
    ['先不回，等他说正事', 'robot', 'wait-for-the-point'],
    ['秒回“在”，然后后悔', 'printer', 'instant-im-here'],
    ['过五分钟回“刚看到”', 'submarine', 'just-saw-it'],
    ['回一个“？”让他自己说', 'npc', 'question-mark-reply'],
  ]],
  ['这几天手头的活做到一半，突然插进一件急事，你通常怎么处理？', [
    ['盯着新消息出了一会儿神，再读一遍才看懂', 'plant'],
    ['一边做一边在群里同步进度，表演努力', 'tailor', 'live-progress'],
    ['硬撑着做完，像卡纸的打印机', 'printer'],
    ['先接下来，明天再说', 'robot', 'accept-for-tomorrow'],
  ]],
  ['过去一周，快下班时你最常做的最后一个动作是什么？', [
    ['到点就合上电脑，脑子里已经在想晚饭', 'malou', 'clock-out-for-dinner'],
    ['坐着看了一阵窗外，回过神才发现已经到点', 'plant', 'window-at-closing'],
    ['盯着那份还卡着的文件，忍不住又试了一遍', 'printer', 'final-retry'],
    ['挨个关掉十几个标签页，顺手又开了一个', 'hamster', 'one-more-tab'],
  ]],
];

const questionTopics = ['开机', '开会', '进度交接', '写周报', '下午三点', '同事私聊', '临时任务', '下班收尾'];

function makeQuestions(rows, earlierTopics = {}) {
  return rows.map(([text, options], index) => ({
    id: 'q' + (index + 1),
    topic: earlierTopics[index] ?? questionTopics[index],
    text,
    options: options.map(([text, state, sceneId]) => ({ text, state, sceneId })),
  }));
}

export const fixedQuestions = makeQuestions(questionRows);

const additionalOptions = [
  [
    ['把昨天那句“再改一下”翻出来，先问要改到什么样', 'translator'],
    ['先把今天的活排一遍，圈出上午最该做的一件', 'gatekeeper', 'morning-priority'],
    ['打开版本记录，确认昨天最后交出去的是哪一份', 'detective', 'morning-version'],
    ['先看哪件事卡在等人，把需要对话的两边拉到一起', 'connector'],
  ],
  [
    ['听到“尽快搞一下”，追问具体要交什么、几点要', 'translator', 'meeting-deliverable'],
    ['新任务一冒出来，就问原来排好的哪件往后挪', 'gatekeeper'],
    ['发现说法变了，翻出上次纪要对一下当时怎么定的', 'detective'],
    ['听见两边互相等答复，散会前帮他们约个对接时间', 'connector', 'meeting-introduction'],
  ],
  [
    ['先确认对方需要文件、当前进度，还是接下来要做的事', 'translator', 'handoff-format'],
    ['把交接项分成今天必须说清和之后再补两类', 'gatekeeper'],
    ['找出最后确认的版本和消息，贴到同一条里', 'detective', 'handoff-record'],
    ['把接手人和有上下文的人拉到一块，免得进度传三遍', 'connector', 'handoff-introduction'],
  ],
  [
    ['把“继续推进”改成下周要交的具体东西', 'translator'],
    ['把做完、延期和主动往后排的事各记一笔', 'gatekeeper'],
    ['翻聊天记录，对照这周改了几版、每次为什么改', 'detective', 'report-revisions'],
    ['先列哪几件事卡在跨组对接，再写谁跟谁碰过头', 'connector'],
  ],
  [
    ['在把一句“弄得顺一点”拆成两条能检查的要求', 'translator'],
    ['把上午漏进来的活重新排队，能挪的先挪出去', 'gatekeeper'],
    ['两个版本并排开着，正在找变化从哪一版开始', 'detective'],
    ['一边回消息，一边给同事找真正能拍板的人', 'connector'],
  ],
  [
    ['回一句“需要我给建议、找资料，还是接手做完？”', 'translator', 'clarify-message'],
    ['问清要做什么和几点要，再看今天排不排得下', 'gatekeeper', 'check-deadline'],
    ['先翻上次聊天，看看这回是不是又卡在同一个地方', 'detective'],
    ['回一句“哪件事？要是这块，我知道该找谁”', 'connector'],
  ],
  [
    ['先问今天要到哪一步，确认该交初稿还是成品', 'translator'],
    ['把两件事摆在一起，问“先做这件的话，原来的晚点交行吗？”', 'gatekeeper', 'trade-off'],
    ['先翻上次怎么处理的，确认这回跟上次卡的是不是同一步', 'detective'],
    ['先问自己要处理哪一段，再把卡点交给最懂的人', 'connector', 'urgent-introduction'],
  ],
  [
    ['给明早那件模糊待办补一句“做到什么算完成”', 'translator'],
    ['圈出明天第一件事，顺手把能晚点做的从首屏挪走', 'gatekeeper'],
    ['把最终版和确认它的消息存到一个地方，再关电脑', 'detective'],
    ['给明早要对接的人留一条消息，让他们知道下一步找谁', 'connector'],
  ],
];

export const questions = makeQuestions(questionRows.map(([text, options], index) => [
  index === 3 ? '最近写周报时，你通常是怎么下手的？' : text,
  [...options, ...additionalOptions[index]],
]));

// Saved attempts keep the question wording and scoring they started with.
const previousRows = questionRows.map(([text, options]) => [text, [...options]]);
previousRows[2][0] = '这几天领导说“这个同步一下”，你的第一反应是？';
previousRows[6][0] = '最近快下班时突然来活，你会？';
const previousTopics = { 2: '群里同步', 6: '下班前接活' };
export const previousQuestions = makeQuestions(previousRows, previousTopics);

const legacyRows = previousRows.map(([text, options]) => [text, [...options]]);
legacyRows[0][1][2] = ['接水、上厕所、擦桌子，一套仪式走完', 'submarine'];
legacyRows[2][1][1] = ['立刻回“收到”，然后开始焦虑', 'printer'];
legacyRows[6][1][0] = ['嘴上说“好的”，心里已经下班', 'malou'];
legacyRows[7] = ['如果这几天能换一种工位形态，你想当？', [
  ['一只会自己吃香蕉的吗喽', 'malou'],
  ['一盆不用说话的绿植', 'plant'],
  ['一台偶尔卡纸但能用的打印机', 'printer'],
  ['一只在跑轮上停不下来的仓鼠', 'hamster'],
]];

export const legacyQuestions = makeQuestions(legacyRows, { ...previousTopics, 7: '工位想象' });

export const states = {
  malou: {
    name: '吗喽型打工人', short: '吗喽', color: '#fff0bc', tags: '摆烂 / 低电量 / 求生欲',
    diagnosis: '你的工位快成香蕉补给站了。',
    symptoms: ['打开文档先叹气。', '看到“同步一下”就想下线。', '下班前 10 分钟效率最高。'],
    advice: ['把任务切成“香蕉大小”，做完一小块就歇口气。', '低电量也可以直接说，回“收到”时顺便给个预计时间。'],
    colleagueView: '平时像在待机，一到饭点信号满格。',
    concentration: '香蕉一到位，电量就回来。',
  },
  npc: {
    name: 'NPC 型员工', short: 'NPC', color: '#ede5ff', tags: '被动 / 省电 / 待机',
    diagnosis: '最近得有人触发对话，你才退出待机。',
    symptoms: ['会议全程静音，被叫到才突然上线。', '群里读完三十条消息，最后回了一个“好”。', '坐邻桌的人有时要看一眼你的椅子，才知道你在。'],
    advice: ['把最有把握的一句提前说，省得等到会议结束。', '今天自己触发一个支线，问同事午饭吃什么。'],
    colleagueView: '只要开口叫你，任务答复还挺靠谱。',
    concentration: '电量还在，等人按一下对话键。',
  },
  printer: {
    name: '打印机成精', short: '打印机', color: '#ffdfd9', tags: '硬撑 / 卡纸 / 嘴硬',
    diagnosis: '天天卡纸，你最近还在硬撑出稿。',
    symptoms: ['嘴上说“快好了”，手上还在试第三个方案。', '休息提醒弹出来，顺手关掉继续干。', '新任务一来，先回“收到”再想从哪儿匀时间。'],
    advice: ['卡在哪一页就说哪一页，早点拉个人一起看。', '接新活时问一句哪件先做，把等待队列缩短一点。'],
    colleagueView: '你总说还能打两页，我们已经在找备用硒鼓了。',
    concentration: '纸盒见底，出稿提示灯还亮着。',
  },
  plant: {
    name: '会议盆栽', short: '盆栽', color: '#e5f6cf', tags: '走神 / 陪坐 / 静音',
    diagnosis: '人在会议室，魂在光合作用。',
    symptoms: ['点头节奏稳定，笔记只写了标题。', '把每次开会听成了下一顿饭的倒计时。', '一听到“还有补充吗”，第一反应是看表。'],
    advice: ['开会前写下一件想弄明白的事，听到答案就划掉。', '会后起来晒两分钟太阳，给自己换个盆位。'],
    colleagueView: '你挑的靠窗座位，让整场会都显得有生机。',
    concentration: '保持日照，偶尔浇点咖啡。',
  },
  tailor: {
    name: '周报裁缝', short: '裁缝', color: '#ffe2ef', tags: '包装 / 表演 / 文字游戏',
    diagnosis: '最近三行进展，经你一缝就是一篇周报。',
    symptoms: ['把“没有新进展”写成“持续跟进中”。', '会议刚结束，脑子里已经排好了三条汇报标题。', '做了半小时的事，花一小时想它怎么写。'],
    advice: ['先记交付物和数字，写周报时有现成的布料。', '今晚只改一遍措辞，把省下来的时间拿去吃饭。'],
    colleagueView: '同一件事你一写，突然就像有三个里程碑。',
    concentration: '针脚很齐，布料刚好三行。',
  },
  submarine: {
    name: '摸鱼潜水艇', short: '潜水艇', color: '#dcecff', tags: '摸鱼 / 隐身 / 深潜',
    diagnosis: '这几天在线绿点在水面上，你在水面下。',
    symptoms: ['接杯水顺路看了三眼茶水间有什么零食。', '摸鱼窗口和正经窗口切换得格外熟练。', '同事问“刚在忙吗”，你已经想好了三种回答。'],
    advice: ['给休息定十分钟，趁没人找你放心浮上来。', '先交一件上午能做完的活，剩下的再排时间。'],
    colleagueView: '你总能在快被点名的时候浮出水面。',
    concentration: '绿点正常，声呐暂时收不到回应。',
  },
  robot: {
    name: '已读不回机器人', short: '机器人', color: '#e2e8fa', tags: '拖延 / 社交省电 / 已读',
    diagnosis: '消息看到了，这几天回复都在排队。',
    symptoms: ['通知弹出的一瞬间就读完了，回复留给下一个自己。', '对“在吗”的期待是对方再发一条正文。', '对话框草稿打了三个字，吃完饭还在那里。'],
    advice: ['先回个可兑现的时间，例如“下午三点给你”。', '把零碎消息凑一批处理，给自己留一段安静时间。'],
    colleagueView: '你的已读到得很准时，回复经常坐下一班车。',
    concentration: '收件正常，发送队列正在缓慢前进。',
  },
  hamster: {
    name: '工位仓鼠', short: '仓鼠', color: '#ffe9d6', tags: '空转 / 跑轮 / 忙碌',
    diagnosis: '这几天忙到飞起，一看跑轮还在原地。',
    symptoms: ['浏览器开了二十个标签，找不到最先打开的那个。', '刚把待办划掉一件，又从群里捡回三件。', '手忙了一整天，下班时想不起完成了什么。'],
    advice: ['上跑轮之前先写下今天最想交付的一件事。', '忙到眼花就站起来走一圈，回来先关掉五个标签。'],
    colleagueView: '你走路都带风，我们只想知道风往哪儿吹。',
    concentration: '跑轮转得飞快，里程表还在想。',
  },
  translator: {
    name: '需求翻译机', short: '翻译机', color: '#d9f5ee', tags: '澄清 / 验收 / 具体化',
    diagnosis: '别人说“简单改一下”，你先问“改完长什么样？”',
    symptoms: ['听见“尽快”，下意识想问具体是哪天几点。', '看到“优化一下”，会先找一份对方觉得满意的例子。', '别人还在聊感觉，你已经写出两条能检查的要求。'],
    advice: ['先确认要交的东西、截止时间和一个验收标准。', '把自己的理解发回去请对方点头，一句话就可以。'],
    colleagueView: '跟你聊完，“差不多”终于变成了大家都能照着做的东西。',
    concentration: '模糊描述已收到，正在翻译成可交付事项。',
  },
  gatekeeper: {
    name: '优先级门卫', short: '门卫', color: '#fff0ce', tags: '排序 / 边界 / 取舍',
    diagnosis: '新活可以进，先说清楚哪件旧活往后排。',
    symptoms: ['看到一列“最急”，习惯先问哪件是今天真要用的。', '日程塞不下时，会直接拿出手里的任务一起排。', '答应交付前，会先说清楚自己做得到的时间。'],
    advice: ['用一句「我现在在做 A，如果你要我先做 B，A 会晚到几点」把取舍说清。', '每天留一小段空档接临时任务，排满了就明确说出下个空档。'],
    colleagueView: '跟你说“都很急”通常没用，得先从里面选一个。',
    concentration: '队伍可以加人，顺序得重新确认。',
  },
  detective: {
    name: '返工侦探', short: '侦探', color: '#f8e1c7', tags: '查版本 / 找记录 / 确认变动',
    diagnosis: '听到“还是上一版好”，你已经在找那条确认记录了。',
    symptoms: ['有人说“之前就是这么定的”，会顺手翻一下原话。', '两份文件名字都叫最终版，你会先查修改时间。', '要重做之前，习惯问清楚到底从哪一步开始变了。'],
    advice: ['确认一次变更，就把旧版、新版和改动原因放在同一条消息里。', '给交付文件加上日期和用途，再贴上同一个出处链接。'],
    colleagueView: '大家说“我记得”，你说“我找到了”。',
    concentration: '最后一次确认已定位，正核对变更从哪一版开始。',
  },
  connector: {
    name: '协作接线员', short: '接线员', color: '#e3ebff', tags: '找人 / 对接 / 接通',
    diagnosis: '自己的待办还没划掉，已经帮三个人找到了对接人。',
    symptoms: ['听见“这个该找谁”，脑子先弹出两个名字。', '发现两个组在等对方，习惯把双方拉到一条消息里。', '自己能提醒下一步，但也容易帮忙帮到变成负责人。'],
    advice: ['引荐时带上背景、卡点和希望对方接的那一步。', '把人接上后就确认谁来跟进，省得进展又全回到你这里。'],
    colleagueView: '找不到人就找你，你像全公司的通讯录快捷键。',
    concentration: '当前线路已接通，下一步请由负责人接听。',
  },
};

export const disclaimer = '本测试仅供娱乐自嘲，不构成任何心理或职业评估';

export const pairedDiagnoses = {
  'connector:detective': '先找出那条确认记录，再把当时拍板的人接上线。',
  'connector:gatekeeper': '对接人已经找到，先说清楚这通电话排在第几位。',
  'connector:hamster': '键盘忙上十个窗口，还能从里面拎出关键对接人。',
  'connector:malou': '咖啡还没续上，通讯录倒已经帮同事打开了三次。',
  'connector:npc': '平时静音待机，问到该找谁时立刻弹出两个名字。',
  'connector:plant': '会开到一半开始走神，听到“找谁”又立刻上线。',
  'connector:printer': '自己这张还卡着，倒是先把别人的线路接通了。',
  'connector:robot': '对接人一秒想到了，转发的那一句还在排队。',
  'connector:submarine': '你从茶水间浮上来，顺手把两个互相等的人拉到一块。',
  'connector:tailor': '人刚对接上，周报里已经有了一节“跨组协作”。',
  'connector:translator': '先把“帮我弄一下”问具体，再拨给真正能接的人。',
  'detective:gatekeeper': '新版本可以改，先确认改了什么、再决定插到哪儿。',
  'detective:hamster': '十几个窗口切个不停，只为找那条“就按这版来”。',
  'detective:malou': '平时等咖啡开机，听见“用上一版”立刻开始翻记录。',
  'detective:npc': '一直静音，等有人问“上次怎么定的”才拿出那条消息。',
  'detective:plant': '会上走神了半场，“还是以前那样”倒是把你叫醒了。',
  'detective:printer': '卡纸还想再试一次，试之前顺手查了哪版开始卡的。',
  'detective:robot': '消息已经读了，回复要等你找到上一次确认。',
  'detective:submarine': '平时在水下，听见“之前不是这样”就带着记录浮上来。',
  'detective:tailor': '版本变化都查齐了，正好给周报缝出一段来龙去脉。',
  'detective:translator': '先找出上一版怎么定，再问这一次改完长什么样。',
  'gatekeeper:hamster': '手上开着十个窗口，嘴上还在给新活排一个位置。',
  'gatekeeper:malou': '电量有限，今天的任务队伍只能放最急的先进。',
  'gatekeeper:npc': '等到被点名才开口，第一句就是“哪件要先做？”',
  'gatekeeper:plant': '会上安静得像盆栽，两件急活撞上时才举手问顺序。',
  'gatekeeper:printer': '卡住的那张还想再打，新来的得先说清排在哪儿。',
  'gatekeeper:robot': '消息先收进队列，问清交付时间才决定往哪儿排。',
  'gatekeeper:submarine': '空档留给茶水间，急活要进来先腾出一个位置。',
  'gatekeeper:tailor': '今天的活先排顺序，周报里再写清哪件为什么后移。',
  'gatekeeper:translator': '“尽快改一下”先翻译成具体交付，再给它找个空位。',
  'hamster:malou': '跑轮转得飞快，电量条一直在喊要吃香蕉。',
  'hamster:npc': '没人点名时不吭声，手上倒开了十几个窗口。',
  'hamster:plant': '开会时在光合作用，散会后立刻上跑轮。',
  'hamster:printer': '跑轮一刻没停，卡住的那页还在重打。',
  'hamster:robot': '十几个窗口都在忙，唯独那个回复框没轮到。',
  'hamster:submarine': '工位上跑轮转得飞快，下一秒人已经潜到茶水间。',
  'hamster:tailor': '白天跑轮停不下来，晚上把转过的圈缝进周报。',
  'malou:npc': '得先有人点名，再等第一口咖啡把台词加载出来。',
  'malou:plant': '开会靠光合作用，散会靠找吃的续航。',
  'malou:printer': '一边等香蕉续命，一边催自己再打最后一页。',
  'malou:robot': '消息看完了，等咖啡续上再决定怎么回。',
  'malou:submarine': '在线绿点留在工位，人在茶水间找补给。',
  'malou:tailor': '电量只够写三行，周报倒缝出了三段。',
  'npc:plant': '开会靠光合作用，被点名才加载台词。',
  'npc:printer': '平时静音待机，被点到的活却能硬撑着打完。',
  'npc:robot': '会上等点名，私聊等正文，两边都在等触发。',
  'npc:submarine': '没被叫到就安静待机，真有人找时刚好在茶水间。',
  'npc:tailor': '会上只说了一句，写进周报能占一整段。',
  'plant:printer': '会上眼神飘到窗外，散会还在死磕那一页。',
  'plant:robot': '开会时走了神，回过神才发现消息也没回。',
  'plant:submarine': '开会时灵魂离席，散会后人也溜去了茶水间。',
  'plant:tailor': '会上听着听着走了神，笔记里还留着能缝进周报的三行字。',
  'printer:robot': '文件还卡着，回消息的队列又多排了一条。',
  'printer:submarine': '卡纸提示还亮着，人先潜去茶水间缓一口。',
  'printer:tailor': '文件卡在最后一页，周报先写上了“持续推进”。',
  'robot:submarine': '在线绿点浮在水面上，回复还在深水区排队。',
  'robot:tailor': '消息回复只差三行，三行周报倒是先缝成了小作文。',
  'submarine:tailor': '白天悄悄潜水，浮上来还能交一份排版齐整的周报。',
  'hamster:translator': '好几个窗口都开了，最后锁定的是“改完到底长什么样”。',
  'malou:translator': '先喝一口咖啡，再把“改一点点”问成能动手的一件事。',
  'npc:translator': '等到被点名才开口，一开口就把“优化一下”问具体。',
  'plant:translator': '上半场在光合作用，听见“你看着办”才想确认交什么。',
  'printer:translator': '那页重打了好几次，终于停下来问哪一版才算合格。',
  'robot:translator': '“在吗”先放一会儿，等看到正文再问对方到底要哪种帮忙。',
  'submarine:translator': '人还在潜水，浮出来的第一句是“你需要我交什么？”',
  'tailor:translator': '做之前把模糊话问具体，写周报时再给结果配上一整段。',
};
