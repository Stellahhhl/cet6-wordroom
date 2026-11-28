// part of speech, additional meanings, memory aid, collocations
const studyNotes = {
  author: ['n. / v.', '作者；作家；撰写', '联系一本熟悉的书：封面上的 author 是作者。', 'the author of a book｜一本书的作者；author a report｜撰写报告'],
  accord: ['n. / v.', '一致；协议；符合；给予', '把 in accord with 和 in agreement with 一起记。', 'in accord with｜与……一致；of one’s own accord｜自愿地'],
  benefit: ['n. / v.', '益处；福利；使受益；从中受益', 'bene- 有「好」的含义，把 benefit 和「得到好处」连起来。', 'benefit from｜从……中受益；for the benefit of｜为了……的利益'],
  economic: ['adj.', '经济的；经济学的；有利可图的', 'economy 是经济，economic 是经济相关的；economical 则侧重节约。', 'economic growth｜经济增长；economic policy｜经济政策'],
  issue: ['n. / v.', '问题；议题；期号；发行；发布；发放', '用 a key issue 和 issue a statement 区分名词与动词。', 'raise an issue｜提出问题；issue a statement｜发表声明；the latest issue｜最新一期'],
  impact: ['n. / v.', '影响；作用；冲击；撞击', '先想象碰撞带来的冲击，再联想到对结果产生的影响。', 'have an impact on｜对……有影响；environmental impact｜环境影响'],
  consumer: ['n.', '消费者；消耗者', 'consume 是消费或消耗，加 -er 表示做这一动作的人。', 'consumer demand｜消费者需求；consumer spending｜消费支出'],
  focus: ['n. / v.', '焦点；中心；聚焦；集中', '把相机对焦联想到注意力集中。', 'focus on｜专注于；the focus of attention｜关注的焦点'],
  apt: ['adj.', '恰当的；易于……的；有天资的', 'an apt example 和 be apt to do 分别记住「恰当」和「容易」。', 'an apt example｜恰当的例子；be apt to do｜容易做某事'],
  flat: ['adj. / n. / adv.', '平坦的；平的；单调的；固定的；公寓；平放地', '从没有起伏的平面，联想到单调的声音和固定的费率。', 'a flat surface｜平坦的表面；a flat rate｜固定费率'],
  address: ['n. / v.', '地址；演说；称呼；向……讲话；处理；着手解决', '把写地址的 address 和解决问题的 address a problem 并排记。', 'address a problem｜解决问题；email address｜电子邮件地址'],
  approach: ['n. / v.', '方法；途径；接近；着手处理', '从「走近目标」联想到「处理问题的途径」。', 'an approach to learning｜一种学习方法；approach a problem｜着手处理问题'],
  account: ['n. / v.', '账户；账目；描述；解释；占（比例）', '把 bank account 和 account for 放在不同场景里记。', 'account for｜解释；占（比例）；take into account｜考虑到'],
  conduct: ['n. / v.', '行为；举止；开展；实施；指挥；传导', '用 conduct research 记「开展」，用 a code of conduct 记「行为」。', 'conduct research｜开展研究；code of conduct｜行为准则'],
  significant: ['adj.', '重要的；显著的；有意义的', '看到 sign 想到「值得标出来」，再记显著变化。', 'significant change｜显著变化；play a significant role｜发挥重要作用']
};
Object.assign(studyNotes, {
  apple: ['n.','苹果','想象咬下一口苹果时听见的清脆声音。','apple juice｜苹果汁；the apple of one’s eye｜掌上明珠'],
  application: ['n.','申请；申请表；应用；应用程序','把申请和应用分别放进 job application 和 mobile application 两个场景。','job application｜求职申请；practical application｜实际应用'],
  accommodate: ['v.','容纳；为……提供住宿；适应；顾及','想到旅馆既要有空间容纳客人，也要照顾他们的需求。','accommodate guests｜接待客人；accommodate different needs｜照顾不同需求'],
  achieve: ['v.','实现；达到；取得','把自己的一个目标放进 achieve a goal 里记。','achieve a goal｜实现目标；achieve success｜获得成功'],
  receive: ['v.','收到；接收；接待；受到','用 receive a message 把「收到」和手机提醒连起来。','receive a message｜收到消息；receive treatment｜接受治疗'],
  environment: ['n.','环境；自然环境；工作或生活条件','把 natural environment 和 learning environment 对比记忆。','protect the environment｜保护环境；working environment｜工作环境'],
  sustainable: ['adj.','可持续的；能够长期维持的','sustain 是维持，-able 表示能够，合起来就是能够持续的。','sustainable development｜可持续发展；sustainable energy｜可持续能源'],
  vocabulary: ['n.','词汇；词汇量；某领域的用词','联想每天加入词单的新词，都是在扩充 vocabulary。','build vocabulary｜积累词汇；active vocabulary｜主动词汇']
});

const mergeMeanings = (original, additional) => [...new Set(
  [original, additional].filter(Boolean).flatMap(value => value.split(/[；;\n]+/)).map(value => value.trim()).filter(Boolean)
)].join('；');

const groupedMeanings = {
  author: [['n.', '作者；作家'], ['v.', '撰写']],
  accord: [['n.', '一致；协议'], ['v.', '符合；给予']],
  benefit: [['n.', '益处；福利'], ['v.', '使受益；从中受益']],
  issue: [['n.', '问题；议题；期号'], ['v.', '发行；发布；发放']],
  impact: [['n.', '影响；作用；冲击'], ['v.', '影响；撞击']],
  focus: [['n.', '焦点；中心'], ['v.', '聚焦；集中']],
  flat: [['adj.', '平坦的；平的；单调的；固定的'], ['n.', '公寓'], ['adv.', '平放地']],
  address: [['n.', '地址；演说'], ['v.', '称呼；向……讲话；处理；着手解决']],
  approach: [['n.', '方法；途径'], ['v.', '接近；着手处理']],
  account: [['n.', '账户；账目；描述'], ['v.', '解释；占（比例）']],
  conduct: [['n.', '行为；举止'], ['v.', '开展；实施；指挥；传导']]
};

function meaningRows(word) {
  const key = word[0].trim().toLowerCase();
  const known = Object.hasOwn(groupedMeanings, key) ? groupedMeanings[key] : [];
  const result = new Map(known);
  const covered = new Set(known.flatMap(([, text]) => text.split('；')));
  const tagged = /(?:^|[；;\n\s])((?:adj|adv|pron|prep|conj|interj|aux|det|num|vt|vi|n|v)\.)\s*/gi;
  const text = word[2] || '';
  const markers = [...text.matchAll(tagged)];
  for (const [index, match] of markers.entries()) {
    const start = match.index + match[0].length;
    const meaning = text.slice(start, markers[index+1]?.index ?? text.length).replace(/^[；;\s]+|[；;\s]+$/g, '');
    if (meaning) result.set(match[1], mergeMeanings(result.get(match[1]), meaning));
  }
  const rest = text.slice(0, markers[0]?.index ?? text.length).split(/[；;\n]+/).map(value=>value.trim()).filter(value=>value && !covered.has(value)).join('；');
  if (rest) {
    const part = result.size || /[\/；]/.test(word[1] || '') ? '补充释义' : word[1] || '释义';
    result.set(part, rest);
  }
  return [...result];
}

function enrichWord(word, dictionary) {
  const term = word[0].trim();
  const note = Object.hasOwn(studyNotes, term.toLowerCase()) ? studyNotes[term.toLowerCase()] : [];
  const entry = dictionary?.get(term.toLowerCase());
  const meaning = mergeMeanings(mergeMeanings(word[2], note[1]), entry?.meaning);
  const cue = meaning.split(/[；;]/)[0];
  const mnemonic = word[4] || note[2] || (cue
    ? '情境联想：为「' + cue + '」想一个亲身经历，把 ' + term + ' 和那个场景绑定，再遮住释义回忆。'
    : '声音联想：听一遍 ' + term + '，跟读并标出自己容易听错的部分，再合上卡片复述。');
  return [term, mergeMeanings(word[1], note[0]), meaning, word[3] || entry?.phonetic || '', mnemonic, word[5] || note[3] || entry?.phrases || ''];
}

async function lookupEnglishEntry(term){
  if(!/^[a-z][a-z'-]{0,60}$/.test(term))return null;
  try{
    const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term),{signal:AbortSignal.timeout(6500)});
    if(response.status===404)return false;
    if(!response.ok)return null;
    const entries=await response.json();
    const parts={noun:'n.',verb:'v.',adjective:'adj.',adverb:'adv.',preposition:'prep.',pronoun:'pron.',conjunction:'conj.',interjection:'interj.'};
    const meanings=entries.flatMap(entry=>entry.meanings);
    const phrases=new Set();
    for(const {definitions} of meanings){
      for(const {example} of definitions){
        if(example&&example.length<100&&example.toLowerCase().includes(term))phrases.add('用法例句｜'+example);
      }
    }
    return {
      meaning:meanings.map(({partOfSpeech,definitions})=>(parts[partOfSpeech]||partOfSpeech)+' '+definitions.map(item=>item.definition).join('；')).join('；'),
      phonetic:entries.map(entry=>entry.phonetic||entry.phonetics.find(item=>item.text)?.text).find(Boolean)||'',
      phrases:[...phrases].slice(0,3).join('；')
    };
  }catch{return null;}
}

let dictionaryJob;
function parseStudyDictionary(csv){
  const dictionary=new Map();
  const rows=csv.split(/\r?\n/);
  const headers=rows.shift().replace(/^\uFEFF/,'').split(',');
  const columns=['word','phonetic','translation'].map(name=>headers.indexOf(name));
  if(columns.includes(-1))throw new Error('Unexpected dictionary format');
  for(const line of rows){
    const fields=[...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(match=>(match[1]??match[2]).replaceAll('""','"'));
    const [term,phonetic,translation]=columns.map(index=>fields[index]);
    if(!term||!translation)continue;
    dictionary.set(term.toLowerCase(),{meaning:translation.replaceAll('\\n','；'),phonetic:phonetic?'/'+phonetic+'/':''});
  }
  if(!dictionary.size)throw new Error('Empty dictionary');
  return dictionary;
}
function loadStudyDictionary() {
  if (!dictionaryJob) {
    if(typeof offlineDictionary!=='undefined'){
      dictionaryJob=Promise.resolve(new Map(Object.entries(offlineDictionary)));
      return dictionaryJob;
    }
    const sources=['https://cdn.jsdelivr.net/gh/skywind3000/ECDICT@master/ecdict.mini.csv','https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.mini.csv'];
    dictionaryJob = Promise.any(sources.map(async url=>{
      const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw new Error('Dictionary unavailable');
      return parseStudyDictionary(await response.text());
    })).catch(()=>{dictionaryJob=undefined;return null;});
  }
  return dictionaryJob;
}

function spellingSuggestions(query,candidates){
  const limit=query.length<5?1:2;
  const ranked=[];
  for(const term of new Set(candidates)){
    if(term===query||!wordPattern.test(term)||Math.abs(term.length-query.length)>limit)continue;
    const rows=[Array.from({length:term.length+1},(_,i)=>i)];
    for(let i=1;i<=query.length;i++){
      const row=[i];
      for(let j=1;j<=term.length;j++){
        const cost=query[i-1]===term[j-1]?0:1;
        row[j]=Math.min(row[j-1]+1,rows[i-1][j]+1,rows[i-1][j-1]+cost);
        if(i>1&&j>1&&query[i-1]===term[j-2]&&query[i-2]===term[j-1])row[j]=Math.min(row[j],rows[i-2][j-2]+1);
      }
      rows.push(row);
    }
    const distance=rows.at(-1).at(-1);
    if(distance<=limit)ranked.push([term,distance]);
  }
  return ranked.sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0])).slice(0,5).map(([term])=>term);
}
