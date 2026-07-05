const SAAS = {
  stopWords: new Set(['i','me','my','myself','we','our','ours','ourselves','you','your','yours','yourself','yourselves','he','him','his','himself','she','her','hers','herself','it','its','itself','they','them','their','theirs','themselves','what','which','who','whom','this','that','these','those','am','is','are','was','were','be','been','being','have','has','had','having','do','does','did','doing','a','an','the','and','but','if','or','because','as','until','while','of','at','by','for','with','about','against','between','into','through','during','before','after','above','below','to','from','up','down','in','out','on','off','over','under','again','further','then','once','here','there','when','where','why','how','all','any','both','each','few','more','most','other','some','such','no','nor','not','only','own','same','so','than','too','very','can','will','just','should','now']),
  tokenize(text) {
    const t = text.toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).filter(w => w.length>1 && !this.stopWords.has(w));
    const bigrams = [];
    for (let i=0;i<t.length-1;i++) bigrams.push(t[i]+' '+t[i+1]);
    return [...t, ...bigrams];
  },
  softmax(arr) { const mx=Math.max(...arr); const ex=arr.map(v=>Math.exp(v-mx)); const s=ex.reduce((a,b)=>a+b,0); return ex.map(v=>v/s); },
  predict(text) {
    const tokens = this.tokenize(text);
    const v = MODEL_DATA.vocab, idf = MODEL_DATA.idf;
    const tfidf = new Float64Array(v.length);
    const tf = {};
    for (const t of tokens) tf[t] = (tf[t]||0)+1;
    const maxTf = Math.max(...Object.values(tf), 1);
    for (const [token, count] of Object.entries(tf)) {
      const idx = v.indexOf(token);
      if (idx >= 0) tfidf[idx] = (count/maxTf)*idf[idx];
    }
    const scores = MODEL_DATA.classes.map((_, c) => {
      let s = MODEL_DATA.intercept[c];
      for (let i=0; i<v.length; i++) s += tfidf[i] * MODEL_DATA.coef[c][i];
      return s;
    });
    const probs = this.softmax(scores);
    const idx = probs.indexOf(Math.max(...probs));
    return { sentiment: MODEL_DATA.classes[idx], confidence: Math.round(probs[idx]*100), probabilities: probs };
  },
  checkUsageLimit(userId) {
    const usage = JSON.parse(localStorage.getItem('saas_usage') || '{}');
    const data = usage[userId] || { count: 0, month: new Date().getMonth() };
    const curMonth = new Date().getMonth();
    if (data.month !== curMonth) { data.count = 0; data.month = curMonth; }
    return data;
  },
  logUsage(userId) {
    const usage = JSON.parse(localStorage.getItem('saas_usage') || '{}');
    const u = usage[userId] || { count: 0, month: new Date().getMonth() };
    const curMonth = new Date().getMonth();
    if (u.month !== curMonth) { u.count = 0; u.month = curMonth; }
    u.count++;
    usage[userId] = u;
    localStorage.setItem('saas_usage', JSON.stringify(usage));
    APP.logActivity(userId, 'api_call', { count: u.count });
    return u;
  },
  getUsage(userId) {
    const usage = JSON.parse(localStorage.getItem('saas_usage') || '{}');
    const u = usage[userId] || { count: 0, month: new Date().getMonth() };
    const curMonth = new Date().getMonth();
    if (u.month !== curMonth) { u.count = 0; u.month = curMonth; }
    return u;
  },
  getLimit(userId) {
    const users = APP.getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return -1;
    const plan = user.plan || 'Free';
    const p = MODEL_DATA.plans.find(p => p.name === plan);
    return p ? p.requests : 100;
  }
};
