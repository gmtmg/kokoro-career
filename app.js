/**
 * ココロキャリア - 30代向けメンタルヘルス×キャリア相談アプリ
 * JavaScript Application Logic
 */

// =====================================================
// Global State
// =====================================================
const state = {
    currentSection: 'home',
    check: {
        currentQuestion: 0,
        answers: [],
        isComplete: false
    },
    career: {
        currentQuestion: 0,
        answers: [],
        isComplete: false
    },
    chat: {
        messages: [],
        isTyping: false
    }
};

// =====================================================
// Burnout Check Questions (MBI-GS Based)
// =====================================================
const burnoutQuestions = [
    // 情緒的消耗感 (Emotional Exhaustion)
    { text: "仕事のために疲れ果てていると感じる", category: "exhaustion" },
    { text: "1日の仕事が終わると、疲れ果ててぐったりする", category: "exhaustion" },
    { text: "朝起きて、また仕事に向き合うと思うと疲れを感じる", category: "exhaustion" },
    { text: "仕事で精神的に消耗していると感じる", category: "exhaustion" },

    // シニシズム (Cynicism)
    { text: "仕事に対する興味や熱意を失っている", category: "cynicism" },
    { text: "自分の仕事の意義や目的に疑問を感じる", category: "cynicism" },
    { text: "仕事に対して冷めた気持ちになっている", category: "cynicism" },
    { text: "会社や仕事のことを考えると気が重くなる", category: "cynicism" },

    // 個人的達成感の低下 (Reduced Personal Accomplishment)
    { text: "自分は仕事で成果を出せていないと感じる", category: "inefficacy" },
    { text: "職場で自分の能力が発揮できていないと思う", category: "inefficacy" },
    { text: "仕事で達成感を得られることが少ない", category: "inefficacy" },
    { text: "自分のスキルや能力に自信が持てない", category: "inefficacy" },

    // ストレス関連
    { text: "仕事のことが頭から離れず、休日も落ち着かない", category: "stress" },
    { text: "睡眠の質が悪くなっている（寝つきが悪い、途中で起きるなど）", category: "stress" },
    { text: "以前楽しめていたことが楽しめなくなっている", category: "stress" },
    { text: "イライラしやすくなったり、感情のコントロールが難しくなっている", category: "stress" }
];

const categoryLabels = {
    exhaustion: "情緒的消耗感",
    cynicism: "仕事への意欲低下",
    inefficacy: "達成感の低下",
    stress: "ストレス症状"
};

// =====================================================
// Career Diagnosis Questions
// =====================================================
const careerQuestions = [
    {
        text: "現在の給与に満足していますか？",
        dimension: "satisfaction",
        options: [
            { text: "とても満足している", stay: 4, change: 0 },
            { text: "まあまあ満足している", stay: 3, change: 1 },
            { text: "やや不満がある", stay: 1, change: 3 },
            { text: "とても不満がある", stay: 0, change: 4 }
        ]
    },
    {
        text: "今の仕事内容にやりがいを感じていますか？",
        dimension: "motivation",
        options: [
            { text: "強く感じている", stay: 4, change: 0 },
            { text: "ある程度感じている", stay: 3, change: 1 },
            { text: "あまり感じていない", stay: 1, change: 3 },
            { text: "全く感じていない", stay: 0, change: 4 }
        ]
    },
    {
        text: "今の会社でキャリアアップの見込みはありますか？",
        dimension: "growth",
        options: [
            { text: "十分にある", stay: 4, change: 0 },
            { text: "ある程度ある", stay: 3, change: 1 },
            { text: "あまりない", stay: 1, change: 3 },
            { text: "全くない", stay: 0, change: 4 }
        ]
    },
    {
        text: "職場の人間関係は良好ですか？",
        dimension: "relationship",
        options: [
            { text: "とても良好", stay: 4, change: 0 },
            { text: "概ね良好", stay: 3, change: 1 },
            { text: "やや問題がある", stay: 1, change: 3 },
            { text: "深刻な問題がある", stay: 0, change: 4 }
        ]
    },
    {
        text: "会社の将来性についてどう思いますか？",
        dimension: "stability",
        options: [
            { text: "安定していて将来性がある", stay: 4, change: 0 },
            { text: "当面は問題ないと思う", stay: 3, change: 1 },
            { text: "やや不安を感じる", stay: 1, change: 3 },
            { text: "かなり不安を感じる", stay: 0, change: 4 }
        ]
    },
    {
        text: "ワークライフバランスは取れていますか？",
        dimension: "satisfaction",
        options: [
            { text: "十分に取れている", stay: 4, change: 0 },
            { text: "ある程度取れている", stay: 3, change: 1 },
            { text: "取れていないことが多い", stay: 1, change: 3 },
            { text: "全く取れていない", stay: 0, change: 4 }
        ]
    },
    {
        text: "今のスキルや経験は市場で通用すると思いますか？",
        dimension: "growth",
        options: [
            { text: "十分に通用する", stay: 2, change: 4 },
            { text: "ある程度通用する", stay: 2, change: 3 },
            { text: "やや心配", stay: 3, change: 2 },
            { text: "通用しないかもしれない", stay: 3, change: 1 }
        ]
    },
    {
        text: "上司から適切な評価を受けていると感じますか？",
        dimension: "motivation",
        options: [
            { text: "十分に評価されている", stay: 4, change: 0 },
            { text: "ある程度評価されている", stay: 3, change: 1 },
            { text: "あまり評価されていない", stay: 1, change: 3 },
            { text: "正当に評価されていない", stay: 0, change: 4 }
        ]
    },
    {
        text: "転職活動をする時間的・精神的余裕はありますか？",
        dimension: "readiness",
        options: [
            { text: "十分にある", stay: 1, change: 4 },
            { text: "ある程度ある", stay: 2, change: 3 },
            { text: "あまりない", stay: 3, change: 2 },
            { text: "全くない", stay: 4, change: 1 }
        ]
    },
    {
        text: "現在の業界・職種に将来性を感じますか？",
        dimension: "stability",
        options: [
            { text: "とても感じる", stay: 4, change: 1 },
            { text: "ある程度感じる", stay: 3, change: 2 },
            { text: "あまり感じない", stay: 1, change: 3 },
            { text: "全く感じない", stay: 0, change: 4 }
        ]
    },
    {
        text: "転職で実現したいことは明確ですか？",
        dimension: "readiness",
        options: [
            { text: "とても明確", stay: 1, change: 4 },
            { text: "ある程度明確", stay: 2, change: 3 },
            { text: "まだ漠然としている", stay: 3, change: 2 },
            { text: "全く決まっていない", stay: 4, change: 1 }
        ]
    },
    {
        text: "今の職場を離れることへの抵抗感はありますか？",
        dimension: "relationship",
        options: [
            { text: "強い抵抗感がある", stay: 4, change: 0 },
            { text: "やや抵抗感がある", stay: 3, change: 1 },
            { text: "あまり抵抗感はない", stay: 1, change: 3 },
            { text: "全く抵抗感はない", stay: 0, change: 4 }
        ]
    }
];

const dimensionLabels = {
    satisfaction: "満足度",
    motivation: "モチベーション",
    growth: "成長機会",
    relationship: "人間関係",
    stability: "安定性",
    readiness: "転職準備度"
};

// =====================================================
// AI Chat Responses
// =====================================================
const chatResponses = {
    stress: [
        "仕事のストレスで眠れないのは、本当につらいですね。30代の86%が強いストレスを感じているというデータもあります。あなただけではありません。",
        "まずは、具体的にどんなことがストレスになっているか、整理してみましょうか？仕事量、人間関係、将来への不安、どれに近いですか？",
        "今夜から試せる方法として、寝る前の「4-7-8呼吸法」がおすすめです。4秒吸って、7秒止めて、8秒かけて吐く。これを3回繰り返すと、副交感神経が優位になり眠りやすくなります。"
    ],
    career: [
        "転職を考えているんですね。30代の転職理由で最も多いのは「給与への不満」、次いで「仕事内容への不満」です。あなたはどんな点に不満を感じていますか？",
        "転職すべきかの判断ポイントは3つあります。①今の不満は転職で解決できるか ②転職市場での自分の価値 ③転職後のリスクとリターン",
        "30代の転職で年収が上がった人は約4割。準備次第でより良いキャリアを築ける可能性は十分あります。キャリア診断機能を使うと、より客観的に判断材料を得られますよ。"
    ],
    relationship: [
        "職場の人間関係、ストレス要因の第1位です。約31%の人が最も大きなストレスとして挙げています。",
        "どんな点で難しさを感じていますか？上司との関係、同僚との関係、部下との関係、それぞれ対処法が少し違います。",
        "人間関係の問題は、コミュニケーションの取り方を変えることで改善できる場合と、環境を変える必要がある場合があります。具体的な状況を教えていただければ、より的確なアドバイスができます。"
    ],
    motivation: [
        "やる気が出ない状態が続くのは、バーンアウト（燃え尽き症候群）の初期サインかもしれません。30代は仕事での責任が増え、プライベートでも変化が多い時期です。",
        "いつ頃からこの状態が続いていますか？2週間以上続いている場合は、セルフチェック機能で現在の状態を確認してみることをおすすめします。",
        "今すぐできることとして、まず「十分な睡眠」と「小さな達成感」を意識してみてください。大きな目標ではなく、今日1つだけ終わらせることを決めて取り組むと、少しずつ感覚が戻ってきます。"
    ],
    salary: [
        "給与への不満、30代の転職理由で最も多い理由です。同じ仕事をしていても、会社によって年収に大きな差があることも。",
        "まずは転職サイトで同職種・同年代の相場を確認してみましょう。自分の市場価値を知ることで、交渉材料にもなりますし、転職の判断材料にもなります。",
        "今の会社で年収アップを狙う場合は、①評価面談での成果アピール ②資格取得 ③部署異動や昇進を狙う、という方法もあります。"
    ],
    overwork: [
        "長時間労働、本当に辛いですよね。仕事量がストレス要因の第2位（22.8%）となっています。",
        "残業が慢性化している場合、まずは「本当に必要な仕事か」を見直してみてください。惰性でやっている作業、他の人に任せられる作業はありませんか？",
        "また、上司に仕事量について相談したことはありますか？83%の人が上司に本音を相談できていないというデータがあります。言いにくいかもしれませんが、状況を伝えることで変わることもあります。"
    ],
    anxiety: [
        "将来への不安、30代は特に感じやすい時期です。キャリア、家族、お金...考えることが増えますよね。",
        "不安を感じた時は、「コントロールできること」と「できないこと」を分けて考えると少し楽になります。できることに集中しましょう。",
        "具体的に何が一番不安ですか？キャリア、健康、人間関係、お金...それぞれに対処法が違いますので、教えていただけると一緒に考えられます。"
    ],
    default: [
        "お話しいただきありがとうございます。30代は仕事でもプライベートでも変化が多く、悩みを抱えやすい時期です。",
        "もう少し具体的に教えていただけますか？例えば、仕事の内容について、人間関係について、将来のキャリアについて、どんなことでも構いません。",
        "一人で抱え込まず、こうして話してみることが第一歩です。遠慮なくお話しください。"
    ]
};

// =====================================================
// DOM Elements
// =====================================================
let elements = {};

// =====================================================
// Initialization
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    initializeEventListeners();

    // Hide loading screen
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
        animateBars();
    }, 500);
});

function initializeElements() {
    elements = {
        // Navigation
        navBtns: document.querySelectorAll('.nav-btn'),
        mobileMenuBtn: document.querySelector('.mobile-menu-btn'),
        mobileNav: document.querySelector('.mobile-nav'),
        sections: document.querySelectorAll('.section'),

        // Check
        checkIntro: document.getElementById('check-intro'),
        checkQuestions: document.getElementById('check-questions'),
        checkResult: document.getElementById('check-result'),
        startCheckBtn: document.getElementById('start-check-btn'),
        checkProgress: document.getElementById('check-progress'),
        currentQ: document.getElementById('current-q'),
        questionText: document.getElementById('question-text'),
        answerOptions: document.getElementById('answer-options'),
        retryCheckBtn: document.getElementById('retry-check'),

        // Career
        careerIntro: document.getElementById('career-intro'),
        careerQuestions: document.getElementById('career-questions'),
        careerResult: document.getElementById('career-result'),
        startCareerBtn: document.getElementById('start-career-btn'),
        careerProgress: document.getElementById('career-progress'),
        careerCurrentQ: document.getElementById('career-current-q'),
        careerQuestionText: document.getElementById('career-question-text'),
        careerAnswerOptions: document.getElementById('career-answer-options'),
        retryCareerBtn: document.getElementById('retry-career'),

        // Chat
        chatMessages: document.getElementById('chat-messages'),
        chatInput: document.getElementById('chat-input'),
        sendBtn: document.getElementById('send-btn'),
        chatSuggestions: document.getElementById('chat-suggestions'),
        suggestionChips: document.querySelectorAll('.suggestion-chip'),

        // Resources
        categoryTabs: document.querySelectorAll('.category-tab'),
        resourceCategories: document.querySelectorAll('.resource-category'),

        // Feature cards
        featureCards: document.querySelectorAll('.feature-card')
    };
}

function initializeEventListeners() {
    // Navigation
    elements.navBtns.forEach(btn => {
        btn.addEventListener('click', () => navigateTo(btn.dataset.section));
    });

    // Mobile menu
    elements.mobileMenuBtn?.addEventListener('click', toggleMobileMenu);

    // Hero actions
    document.querySelectorAll('[data-action="start-check"]').forEach(btn => {
        btn.addEventListener('click', () => {
            navigateTo('check');
            startCheck();
        });
    });

    document.querySelectorAll('[data-action="start-chat"]').forEach(btn => {
        btn.addEventListener('click', () => navigateTo('chat'));
    });

    // Feature cards
    elements.featureCards.forEach(card => {
        card.addEventListener('click', () => navigateTo(card.dataset.section));
    });

    // Check
    elements.startCheckBtn?.addEventListener('click', startCheck);
    elements.answerOptions?.addEventListener('click', handleCheckAnswer);
    elements.retryCheckBtn?.addEventListener('click', resetCheck);

    // Career
    elements.startCareerBtn?.addEventListener('click', startCareer);
    elements.careerAnswerOptions?.addEventListener('click', handleCareerAnswer);
    elements.retryCareerBtn?.addEventListener('click', resetCareer);

    // Chat
    elements.sendBtn?.addEventListener('click', sendMessage);
    elements.chatInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    elements.chatInput?.addEventListener('input', autoResizeTextarea);
    elements.suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            elements.chatInput.value = chip.dataset.message;
            sendMessage();
        });
    });

    // Resources
    elements.categoryTabs.forEach(tab => {
        tab.addEventListener('click', () => switchResourceCategory(tab.dataset.category));
    });
}

// =====================================================
// Navigation
// =====================================================
function navigateTo(sectionId) {
    // Update state
    state.currentSection = sectionId;

    // Update nav buttons
    elements.navBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.section === sectionId);
    });

    // Update sections
    elements.sections.forEach(section => {
        section.classList.toggle('active', section.id === sectionId);
    });

    // Close mobile menu
    elements.mobileNav?.classList.remove('active');
    elements.mobileMenuBtn?.classList.remove('active');

    // Scroll to top
    window.scrollTo(0, 0);

    // Animate bars on home section
    if (sectionId === 'home') {
        setTimeout(animateBars, 100);
    }
}

function toggleMobileMenu() {
    elements.mobileNav?.classList.toggle('active');
    elements.mobileMenuBtn?.classList.toggle('active');
}

// =====================================================
// Burnout Check
// =====================================================
function startCheck() {
    state.check = {
        currentQuestion: 0,
        answers: [],
        isComplete: false
    };

    elements.checkIntro.style.display = 'none';
    elements.checkQuestions.style.display = 'block';
    elements.checkResult.style.display = 'none';

    showCheckQuestion();
}

function showCheckQuestion() {
    const q = burnoutQuestions[state.check.currentQuestion];

    // Update progress
    const progress = ((state.check.currentQuestion) / burnoutQuestions.length) * 100;
    elements.checkProgress.style.width = `${progress}%`;
    elements.currentQ.textContent = state.check.currentQuestion + 1;

    // Update question
    elements.questionText.textContent = q.text;

    // Reset answer buttons
    elements.answerOptions.querySelectorAll('.answer-btn').forEach(btn => {
        btn.classList.remove('selected');
    });

    // Animate question card
    const card = document.getElementById('question-card');
    card.style.animation = 'none';
    card.offsetHeight; // Trigger reflow
    card.style.animation = 'slideIn 0.3s ease';
}

function handleCheckAnswer(e) {
    if (!e.target.classList.contains('answer-btn')) return;

    const value = parseInt(e.target.dataset.value);
    const category = burnoutQuestions[state.check.currentQuestion].category;

    // Save answer
    state.check.answers.push({ value, category });

    // Visual feedback
    e.target.classList.add('selected');

    // Next question or show results
    setTimeout(() => {
        state.check.currentQuestion++;

        if (state.check.currentQuestion >= burnoutQuestions.length) {
            showCheckResults();
        } else {
            showCheckQuestion();
        }
    }, 300);
}

function showCheckResults() {
    state.check.isComplete = true;

    elements.checkQuestions.style.display = 'none';
    elements.checkResult.style.display = 'block';

    // Calculate scores
    const totalScore = state.check.answers.reduce((sum, a) => sum + a.value, 0);
    const maxScore = burnoutQuestions.length * 4;

    const categoryScores = {};
    state.check.answers.forEach(a => {
        if (!categoryScores[a.category]) {
            categoryScores[a.category] = { total: 0, count: 0 };
        }
        categoryScores[a.category].total += a.value;
        categoryScores[a.category].count++;
    });

    // Update score display
    const scoreValue = document.getElementById('score-value');
    const scoreCircle = document.getElementById('score-circle');
    const resultLevel = document.getElementById('result-level');
    const resultDescription = document.getElementById('result-description');

    scoreValue.textContent = totalScore;

    // Determine level
    let level, levelText, description;
    const percentage = totalScore / maxScore;

    if (percentage < 0.25) {
        level = 'low';
        levelText = '良好な状態';
        description = '現在のあなたのバーンアウトリスクは低いです。今の良い状態を維持するために、セルフケアを継続しましょう。ストレスを感じた時は早めに対処することが大切です。';
    } else if (percentage < 0.5) {
        level = 'medium';
        levelText = '注意が必要';
        description = 'やや疲労やストレスが蓄積している可能性があります。休息を意識的に取り、ストレス対処法を実践してみてください。状態が続くようであれば、誰かに相談することをおすすめします。';
    } else if (percentage < 0.75) {
        level = 'high';
        levelText = 'かなりの負担';
        description = '心身にかなりの負担がかかっている状態です。できるだけ早く休息を取り、信頼できる人に相談してください。必要であれば、専門家（産業医、カウンセラー）への相談も検討しましょう。';
    } else {
        level = 'very-high';
        levelText = '深刻な状態';
        description = 'バーンアウトのリスクが非常に高い状態です。今すぐ休息を取り、専門家に相談することを強くおすすめします。一人で抱え込まず、周囲のサポートを受けてください。';
    }

    scoreCircle.className = `score-circle ${level}`;
    resultLevel.className = `result-level ${level}`;
    resultLevel.textContent = levelText;
    resultDescription.innerHTML = `<p>${description}</p>`;

    // Category breakdown
    const breakdownItems = document.getElementById('breakdown-items');
    breakdownItems.innerHTML = '';

    Object.entries(categoryScores).forEach(([category, data]) => {
        const avg = data.total / data.count;
        const percentage = (avg / 4) * 100;

        breakdownItems.innerHTML += `
            <div class="breakdown-item">
                <span class="breakdown-label">${categoryLabels[category]}</span>
                <div class="breakdown-bar-container">
                    <div class="breakdown-bar" style="width: ${percentage}%"></div>
                </div>
                <span class="breakdown-score">${avg.toFixed(1)} / 4</span>
            </div>
        `;
    });

    // Action cards based on results
    const actionCards = document.getElementById('action-cards');
    actionCards.innerHTML = '';

    const actions = getRecommendedActions(categoryScores, level);
    actions.forEach(action => {
        actionCards.innerHTML += `
            <div class="action-card">
                <h4>${action.title}</h4>
                <p>${action.description}</p>
            </div>
        `;
    });
}

function getRecommendedActions(categoryScores, level) {
    const actions = [];

    // Level-based actions
    if (level === 'very-high' || level === 'high') {
        actions.push({
            title: '専門家への相談',
            description: '産業医やカウンセラーなど、専門家に相談することを検討してください。'
        });
    }

    // Category-based actions
    const highest = Object.entries(categoryScores)
        .sort((a, b) => (b[1].total / b[1].count) - (a[1].total / a[1].count));

    if (highest[0]) {
        const [category] = highest[0];
        switch (category) {
            case 'exhaustion':
                actions.push({
                    title: '休息の確保',
                    description: '意識的に休む時間を作りましょう。睡眠時間の確保が最優先です。'
                });
                break;
            case 'cynicism':
                actions.push({
                    title: '仕事の意義の再確認',
                    description: 'なぜこの仕事をしているのか、本来の目的を振り返ってみましょう。'
                });
                break;
            case 'inefficacy':
                actions.push({
                    title: '小さな成功体験',
                    description: '達成可能な小さな目標を設定し、成功体験を積み重ねましょう。'
                });
                break;
            case 'stress':
                actions.push({
                    title: 'ストレス対処法の実践',
                    description: '対処法ガイドを参考に、自分に合ったストレス解消法を見つけましょう。'
                });
                break;
        }
    }

    actions.push({
        title: 'AI相談を活用',
        description: '一人で抱え込まず、AI相談で今の気持ちを話してみませんか。'
    });

    return actions.slice(0, 3);
}

function resetCheck() {
    state.check = {
        currentQuestion: 0,
        answers: [],
        isComplete: false
    };

    elements.checkIntro.style.display = 'block';
    elements.checkQuestions.style.display = 'none';
    elements.checkResult.style.display = 'none';
}

// =====================================================
// Career Diagnosis
// =====================================================
function startCareer() {
    state.career = {
        currentQuestion: 0,
        answers: [],
        isComplete: false
    };

    elements.careerIntro.style.display = 'none';
    elements.careerQuestions.style.display = 'block';
    elements.careerResult.style.display = 'none';

    showCareerQuestion();
}

function showCareerQuestion() {
    const q = careerQuestions[state.career.currentQuestion];

    // Update progress
    const progress = ((state.career.currentQuestion) / careerQuestions.length) * 100;
    elements.careerProgress.style.width = `${progress}%`;
    elements.careerCurrentQ.textContent = state.career.currentQuestion + 1;

    // Update question
    elements.careerQuestionText.textContent = q.text;

    // Update options
    elements.careerAnswerOptions.innerHTML = q.options.map((opt, i) => `
        <button class="answer-btn" data-index="${i}">${opt.text}</button>
    `).join('');

    // Animate question card
    const card = document.getElementById('career-question-card');
    card.style.animation = 'none';
    card.offsetHeight; // Trigger reflow
    card.style.animation = 'slideIn 0.3s ease';
}

function handleCareerAnswer(e) {
    if (!e.target.classList.contains('answer-btn')) return;

    const q = careerQuestions[state.career.currentQuestion];
    const optionIndex = parseInt(e.target.dataset.index);
    const option = q.options[optionIndex];

    // Save answer
    state.career.answers.push({
        dimension: q.dimension,
        stay: option.stay,
        change: option.change
    });

    // Visual feedback
    e.target.classList.add('selected');

    // Next question or show results
    setTimeout(() => {
        state.career.currentQuestion++;

        if (state.career.currentQuestion >= careerQuestions.length) {
            showCareerResults();
        } else {
            showCareerQuestion();
        }
    }, 300);
}

function showCareerResults() {
    state.career.isComplete = true;

    elements.careerQuestions.style.display = 'none';
    elements.careerResult.style.display = 'block';

    // Calculate scores
    let totalStay = 0;
    let totalChange = 0;
    const dimensionScores = {};

    state.career.answers.forEach(a => {
        totalStay += a.stay;
        totalChange += a.change;

        if (!dimensionScores[a.dimension]) {
            dimensionScores[a.dimension] = { stay: 0, change: 0, count: 0 };
        }
        dimensionScores[a.dimension].stay += a.stay;
        dimensionScores[a.dimension].change += a.change;
        dimensionScores[a.dimension].count++;
    });

    // Determine career type
    const careerType = document.getElementById('career-type');
    const careerAdvice = document.getElementById('career-advice');

    const ratio = totalChange / (totalStay + totalChange);
    let type, advice;

    if (ratio < 0.35) {
        type = '現職継続タイプ';
        advice = `
            <p>診断結果から、現在の職場に留まることで得られるメリットが大きいと考えられます。</p>
            <p>ただし、不満に感じている点については、上司や人事に相談するなど、現職での改善を試みることをおすすめします。</p>
            <p>転職は最終手段として考え、まずは今の環境でできることを探してみましょう。</p>
        `;
    } else if (ratio < 0.5) {
        type = '様子見タイプ';
        advice = `
            <p>転職するか現職に留まるか、どちらにも一長一短がある状態です。</p>
            <p>まずは転職市場での自分の価値を確認してみましょう。求人を見たり、転職エージェントに相談してみることで、選択肢が明確になります。</p>
            <p>焦って決める必要はありません。情報収集をしながら、半年〜1年かけて判断しても遅くはありません。</p>
        `;
    } else if (ratio < 0.65) {
        type = '転職検討タイプ';
        advice = `
            <p>現職への不満がやや高く、転職を検討する価値があると考えられます。</p>
            <p>まずは「転職で何を実現したいのか」を明確にしましょう。給与、仕事内容、ワークライフバランスなど、優先順位を決めることが大切です。</p>
            <p>30代の転職で年収が上がった人は約4割。準備をしっかりすれば、良い転職につながります。</p>
        `;
    } else {
        type = '転職推奨タイプ';
        advice = `
            <p>現職での改善が難しい、または転職のメリットが大きい状態と考えられます。</p>
            <p>転職活動を本格的に始めることをおすすめします。ただし、感情的な判断は禁物。しっかり準備をして、納得のいく転職を目指しましょう。</p>
            <p>退職前に次の仕事を決めておくことで、焦らず良い選択ができます。</p>
        `;
    }

    careerType.textContent = type;
    careerAdvice.innerHTML = advice;

    // Dimensions chart
    const dimensionsChart = document.getElementById('dimensions-chart');
    dimensionsChart.innerHTML = '';

    const dimensions = ['satisfaction', 'motivation', 'growth', 'relationship', 'stability'];
    dimensions.forEach(dim => {
        if (dimensionScores[dim]) {
            const data = dimensionScores[dim];
            const total = data.stay + data.change;
            const stayPct = (data.stay / total) * 100;
            const changePct = (data.change / total) * 100;

            dimensionsChart.innerHTML += `
                <div class="dimension-item">
                    <span class="dimension-label">${dimensionLabels[dim]}</span>
                    <div class="dimension-bar-container">
                        <div class="dimension-bar stay" style="width: ${stayPct}%"></div>
                    </div>
                    <div class="dimension-labels">
                        <span>継続 ${Math.round(stayPct)}%</span>
                        <span>転職 ${Math.round(changePct)}%</span>
                    </div>
                </div>
            `;
        }
    });

    // Next steps
    const nextStepsList = document.getElementById('next-steps-list');
    const steps = getNextSteps(ratio, dimensionScores);

    nextStepsList.innerHTML = steps.map((step, i) => `
        <div class="next-step-item">
            <span class="step-number">${i + 1}</span>
            <div class="step-content">
                <h4>${step.title}</h4>
                <p>${step.description}</p>
            </div>
        </div>
    `).join('');
}

function getNextSteps(ratio, dimensionScores) {
    const steps = [];

    if (ratio < 0.5) {
        steps.push({
            title: '不満点を整理する',
            description: '現職で感じている不満を具体的に書き出し、改善可能かどうかを検討しましょう。'
        });
        steps.push({
            title: '上司・人事に相談',
            description: '改善可能な不満については、適切なタイミングで相談を。83%の人が相談できていない中、一歩踏み出すことで変わることもあります。'
        });
    } else {
        steps.push({
            title: '転職の軸を決める',
            description: '給与、仕事内容、勤務地、ワークライフバランスなど、譲れない条件を明確にしましょう。'
        });
        steps.push({
            title: '市場価値を確認',
            description: '転職サイトで同職種の求人を見たり、エージェントに相談して、自分の市場価値を把握しましょう。'
        });
    }

    steps.push({
        title: 'スキルの棚卸し',
        description: 'これまでの経験で得たスキル・実績を整理しておくと、現職でのアピールにも転職活動にも役立ちます。'
    });

    return steps;
}

function resetCareer() {
    state.career = {
        currentQuestion: 0,
        answers: [],
        isComplete: false
    };

    elements.careerIntro.style.display = 'block';
    elements.careerQuestions.style.display = 'none';
    elements.careerResult.style.display = 'none';
}

// =====================================================
// Chat
// =====================================================
function sendMessage() {
    const message = elements.chatInput?.value?.trim();
    if (!message || state.chat.isTyping) return;

    // Disable send button during processing
    if (elements.sendBtn) {
        elements.sendBtn.disabled = true;
    }

    // Hide suggestions after first message
    if (elements.chatSuggestions) {
        elements.chatSuggestions.style.display = 'none';
    }

    // Add user message
    addMessage(message, 'user');
    if (elements.chatInput) {
        elements.chatInput.value = '';
    }
    autoResizeTextarea();

    // Show typing indicator
    state.chat.isTyping = true;
    showTypingIndicator();

    // Generate response with realistic delay
    const typingDelay = 1000 + Math.random() * 1000;
    setTimeout(() => {
        hideTypingIndicator();
        state.chat.isTyping = false;

        // Re-enable send button
        if (elements.sendBtn) {
            elements.sendBtn.disabled = false;
        }

        const response = generateResponse(message);
        response.forEach((text, i) => {
            setTimeout(() => addMessage(text, 'ai'), i * 600);
        });
    }, typingDelay);
}

function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;

    const avatar = type === 'ai' ? '🤖' : '👤';

    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <p>${text}</p>
        </div>
    `;

    elements.chatMessages.appendChild(messageDiv);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;

    state.chat.messages.push({ text, type });
}

function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message ai-message';
    indicator.id = 'typing-indicator';
    indicator.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    elements.chatMessages.appendChild(indicator);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

function generateResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Keyword matching with priority
    const keywords = {
        stress: ['ストレス', '眠れない', '疲れ', '辛い', 'つらい', '限界', '休めない', '不眠'],
        career: ['転職', 'キャリア', '仕事を変え', '辞めたい', '退職', '異動', '将来'],
        relationship: ['上司', '人間関係', '同僚', '部下', 'パワハラ', 'いじめ', '嫌い', '苦手な人'],
        motivation: ['やる気', 'モチベーション', '意欲', 'やりがい', '無気力', '興味がない', '楽しくない'],
        salary: ['給与', '年収', '給料', 'お金', '収入', '昇給', 'ボーナス', '安い'],
        overwork: ['残業', '長時間', '休日出勤', '忙しい', '仕事量', '過労', '働きすぎ'],
        anxiety: ['不安', '心配', '怖い', 'わからない', '迷っている', '悩んでいる']
    };

    // Check each category
    for (const [category, words] of Object.entries(keywords)) {
        if (words.some(word => lowerMessage.includes(word))) {
            return chatResponses[category] || chatResponses.default;
        }
    }

    return chatResponses.default;
}

function autoResizeTextarea() {
    elements.chatInput.style.height = 'auto';
    elements.chatInput.style.height = Math.min(elements.chatInput.scrollHeight, 120) + 'px';
}

// =====================================================
// Resources
// =====================================================
function switchResourceCategory(category) {
    // Update tabs
    elements.categoryTabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.category === category);
    });

    // Update content
    elements.resourceCategories.forEach(cat => {
        cat.classList.toggle('active', cat.dataset.category === category);
    });
}

// =====================================================
// Animations
// =====================================================
function animateBars() {
    const bars = document.querySelectorAll('.bar');
    bars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0';
        setTimeout(() => {
            bar.style.width = width;
        }, 100);
    });
}

// =====================================================
// Utility Functions
// =====================================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle window resize
window.addEventListener('resize', debounce(() => {
    if (window.innerWidth > 768) {
        elements.mobileNav?.classList.remove('active');
        elements.mobileMenuBtn?.classList.remove('active');
    }
}, 250));

// Back to top button
const backToTopBtn = document.getElementById('back-to-top');
if (backToTopBtn) {
    window.addEventListener('scroll', debounce(() => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }, 100));

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// =====================================================
// Toast Notifications
// =====================================================
function showToast(message, type = 'default') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.className = `toast ${type}`;

    // Show toast
    setTimeout(() => toast.classList.add('show'), 10);

    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// =====================================================
// Save Results Feature
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
    // Save check result button
    const saveCheckBtn = document.getElementById('save-check-result');
    if (saveCheckBtn) {
        saveCheckBtn.addEventListener('click', saveCheckResultAsImage);
    }

    // Save career result button
    const saveCareerBtn = document.getElementById('save-career-result');
    if (saveCareerBtn) {
        saveCareerBtn.addEventListener('click', saveCareerResultAsText);
    }
});

async function saveCareerResultAsText() {
    try {
        const careerType = document.getElementById('career-type')?.textContent;

        const summary = `
【ココロキャリア キャリア診断結果】

診断タイプ: ${careerType}

診断日: ${new Date().toLocaleDateString('ja-JP')}

※この結果は参考情報です。
重要な判断は複数の情報源を参考にしてください。
        `.trim();

        await navigator.clipboard.writeText(summary);
        showToast('結果をクリップボードにコピーしました', 'success');
    } catch (error) {
        showToast('コピーに失敗しました', 'error');
        console.error('Failed to copy:', error);
    }
}

async function saveCheckResultAsImage() {
    const resultCard = document.getElementById('result-card');
    if (!resultCard) return;

    try {
        // Create a simple text summary since we can't use html2canvas
        const scoreValue = document.getElementById('score-value')?.textContent;
        const resultLevel = document.getElementById('result-level')?.textContent;

        const summary = `
【ココロキャリア バーンアウト診断結果】

スコア: ${scoreValue} / 64
レベル: ${resultLevel}

診断日: ${new Date().toLocaleDateString('ja-JP')}

※この結果は参考情報です。
深刻な症状がある場合は専門家にご相談ください。
        `.trim();

        // Copy to clipboard
        await navigator.clipboard.writeText(summary);
        showToast('結果をクリップボードにコピーしました', 'success');
    } catch (error) {
        showToast('コピーに失敗しました', 'error');
        console.error('Failed to copy:', error);
    }
}
