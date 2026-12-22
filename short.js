var SH=D.short||{plans:[],results:{},weights:{},ic:{},calib:{},params:{}};
function stTag(s){var c=s.indexOf('禁止')>=0?'org':(s.indexOf('有效')>=0?'up':(s.indexOf('暂不')>=0?'mut':'gold'));return '<span class="tag '+c+'">'+s+'</span>'}
function planRows(){if(!SH.plans.length)return '<tr><td colspan="9" class="mut">今日无符合短线条件的股票，允许空仓，不强行推荐。</td></tr>';
return SH.plans.map(function(p){return '<tr class="row" onclick="openPlan(\''+p.code+'\')"><td><b>'+esc(p.name)+'</b><br><small class="mut">'+p.code+' · '+esc(p.sector)+'</small></td><td class="gold"><b>'+p.score+'</b></td><td>¥<span data-live-price="'+p.code+'">'+fmt(p.price)+'</span><br><small class="'+cls(p.pct)+'" data-live-pct="'+p.code+'">'+sgn(p.pct)+'%</small></td><td>¥'+fmt(p.zone[0])+'~'+fmt(p.zone[1])+'<br><small class="mut">最佳 ¥'+fmt(p.best_buy)+'</small></td><td class="up">¥'+fmt(p.tp1)+'<br><small>第二 ¥'+fmt(p.tp2)+'</small></td><td class="dn">¥'+fmt(p.stop)+'</td><td>2-3日</td><td>'+esc(p.type)+'</td><td>'+stTag(p.status)+'<br><small class="mut" data-live-status="'+p.code+'"></small></td></tr>'}).join('')}
function todayStrategyHtml(){var e=(SH.results.E||{})['标准']||{};
return '<h2 class="sec">今日<span>交易策略</span> <small>2-3日超短线 · 价格为模型参考区间，非保证成交价 · 点行看详情</small></h2>'
+'<div class="card" style="overflow-x:auto"><table><thead><tr><th>股票</th><th>综合评分</th><th>当前价格</th><th>建议买入区间</th><th>止盈价格</th><th>止损价格</th><th>持股周期</th><th>信号类型</th><th>信号状态</th></tr></thead><tbody>'+planRows()+'</tbody></table>'
+'<p class="note">择时信号「'+D.timing.signal+'」建议总仓位 '+D.timing.position+'%（防守时短线更应轻仓）。买入条件未触发显示暂不买入；大幅偏离买入区间标记等待回踩·禁止追高。T+1：当日买入不能当日卖出。</p></div>'
+'<h2 class="sec">策略<span>历史表现</span> <small>多因子综合策略(E)标准参数历史回测 · 非未来收益承诺</small></h2>'
+'<div class="dense">'
+[['累计收益率',sgn(e.total_pct||0)+'%'],['胜率(已完成)',fmt(e.win_rate,1)+'%'],['盈亏比',fmt(e.pl_ratio)],['最大回撤',fmt(e.max_dd_pct)+'%'],['平均持股',fmt(e.avg_hold)+'日'],['回测交易',e.n+'笔'],['近30交易日收益(约)',sgn(e.recent30_pct||0)+'%'],['近100笔胜率',fmt(e.last100_win,1)+'%']]
.map(function(x){return '<div class="stat"><div class="lb">'+x[0]+'</div><div class="vl gold">'+x[1]+'</div></div>'}).join('')
+'</div><p class="note">口径：信号日收盘后产生、次日开盘执行、单票1/3仓位事件回测、单边成本0.18%。历史回测≠模拟盘≠真实交易，含幸存者偏差，详见「短线回测PK」。</p>'}
function openPlan(code){var p=SH.plans.find(function(x){return x.code===code});if(!p)return;
var subs=Object.keys(p.subs).map(function(k){return '<div class="fbar"><span style="width:64px">'+k+'</span><div class="tr"><div class="fl" style="width:'+p.subs[k]+'%"></div></div><span>'+p.subs[k]+'</span></div>'}).join('');
$('modalBox').innerHTML='<button class="btn2" style="float:right" onclick="closeModal()">✕ 关闭</button>'
+'<h3 style="margin:4px 0">'+esc(p.name)+' <small class="mut">'+p.code+' · '+esc(p.sector)+'</small> <span class="score">'+p.score+'</span></h3>'
+'<p>'+stTag(p.status)+' <span class="tag">'+esc(p.type)+'</span> <span class="mut">现价 ¥'+fmt(p.price)+' '+sgn(p.pct)+'% · RSI '+p.rsi+' · 量比 '+p.vr+' · 5日 '+sgn(p.ret5)+'% · 10日 '+sgn(p.ret10)+'%</span></p>'
+'<div class="grid g2"><div class="card"><b class="gold">买入计划</b><p style="line-height:2">理想买入区间 ¥'+fmt(p.zone[0])+' ~ ¥'+fmt(p.zone[1])+'<br>最佳参考买入价 <b>¥'+fmt(p.best_buy)+'</b><br>突破触发价 ¥'+fmt(p.break_trigger)+'<br>回踩触发价 ¥'+fmt(p.pull_trigger)+'（MA5）<br>买入条件：'+esc(p.cond)+'<br>预计持股 2-3 个交易日 · 目标风险收益比 '+p.rr+':1（止盈按1.5倍风险距离设定）</p></div>'
+'<div class="card"><b class="gold">卖出计划</b><p style="line-height:2">第一止盈 ¥'+fmt(p.tp1)+'（评估部分止盈）<br>第二止盈 ¥'+fmt(p.tp2)+'（按规则退出）<br>止损价 <span class="dn"><b>¥'+fmt(p.stop)+'</b></span><br>移动止盈：盈利后跌破MA5或自高点回撤超1倍ATR时上移保护位<br>最大持股：第3个交易日未达预期时间退出<br>趋势破坏：收盘跌破MA10退出</p></div></div>'
+'<h4>短线因子分（权重由训练集IC校准）</h4>'+subs
+'<p class="note">MA5 ¥'+fmt(p.ma5)+' · MA10 ¥'+fmt(p.ma10)+' · MA20 ¥'+fmt(p.ma20)+'。价格为模型参考区间，不是保证成交价；T+1当日买入不能卖出，止损触发但跌停无法成交时需继续跟踪，不能假设已卖出。研究展示，不构成投资建议。</p>'
+'<button class="btn" onclick="prefillHold(\''+p.code+'\','+p.best_buy+','+p.tp1+','+p.stop+')">录入持股管理</button>';
$('modal').style.display='block'}
function shortHtml(){var w=SH.weights,ic=SH.ic;
return '<section class="mod" id="mod-short"><h2 class="sec">短线<span>交易计划</span> <small>2-3日超短线 · 每日重点观察≤10只 · 无符合条件允许空仓</small></h2>'
+'<div class="card" style="border-color:var(--org)"><b class="org">先看大盘</b> <span class="mut">择时「'+D.timing.signal+'」建议总仓位 '+D.timing.position+'% · 市场情绪 '+SH.sentiment+'/100。防守环境下短线信号失败率更高，轻仓或空仓。</span></div>'
+todayStrategyHtml()
+'<h2 class="sec">评分模型与<span>权重校准</span></h2><div class="card" style="overflow-x:auto"><table><thead><tr><th>因子</th><th>权重</th><th>训练集Rank IC</th></tr></thead><tbody>'
+Object.keys(w).map(function(k){return '<tr><td>'+k+'</td><td>'+Math.round(w[k]*100)+'%</td><td class="'+cls(ic[k])+'">'+fmt(ic[k],3)+'</td></tr>'}).join('')
+'</tbody></table><p class="note">'+esc(SH.note||'')+' 训练区间 '+(SH.calib.train||'')+'，样本外 '+(SH.calib.oos||'')+'，因子池 '+(SH.calib.pool||'')+' 只、'+(SH.calib.days||'')+' 个信号日。板块强度为名称关键词推导口径。样本不足时回测不具备充分统计意义。</p></div></section>'}
function pkHtml(){var names={A:'A 放量突破',B:'B 缩量回踩',C:'C MACD趋势',D:'D 龙头强势',E:'E 多因子综合'};
return '<section class="mod" id="mod-pk"><h2 class="sec">短线回测<span>PK</span> <small>五策略同口径 · 次日开盘执行 · T+1 · 单边成本0.18%</small></h2>'
+'<div class="card"><div class="ctl"><label>参数组 <select id="pkParam" onchange="renderPK()"><option>保守</option><option selected>标准</option><option>激进</option></select></label>'
+'<span class="mut">保守 止盈4%/止损3% · 标准 6%/4% · 激进 9%/5%（预计算三组）</span></div><div id="pkBox"></div></div>'
+'<div class="card" style="margin-top:12px"><b>E策略净值与回撤（标准参数）</b><div id="pkChart" class="chart"></div><div id="pkSeg"></div></div>'
+'<h2 class="sec">最近交易<span>记录</span> <small>E策略标准参数 · 最近40笔已完成交易</small></h2><div class="card" style="overflow-x:auto;max-height:420px;overflow-y:auto"><table><thead><tr><th>买入日</th><th>股票</th><th>买入价</th><th>退出日</th><th>收益%</th><th>持股日</th><th>退出原因</th></tr></thead><tbody id="pkTrades"></tbody></table></div>'
+'<p class="note">胜率仅统计已完成交易；未完成/观察信号不计入。不能仅凭历史收益最高认定最优，须同时看回撤、交易次数与样本外。池为今日筛选因子池，含幸存者偏差；停牌跳过、涨跌停开盘近似不可成交；事件回测单票1/3仓位、重叠交易简化处理。历史回测不代表未来收益。</p></section>'}
function renderPK(){var par=$('pkParam')?$('pkParam').value:'标准';var names={A:'A 放量突破',B:'B 缩量回踩',C:'C MACD趋势',D:'D 龙头强势',E:'E 多因子综合'};
var rows=Object.keys(names).map(function(k){var s=(SH.results[k]||{})[par];if(!s)return '<tr><td>'+names[k]+'</td><td colspan="9" class="mut">样本不足</td></tr>';
var oos=s.segments?s.segments['样本外']:null;
return '<tr><td><b>'+names[k]+'</b></td><td class="'+cls(s.total_pct)+'">'+sgn(s.total_pct)+'%</td><td>'+sgn(s.ann_pct)+'%</td><td>'+fmt(s.win_rate,1)+'%</td><td>'+fmt(s.pl_ratio)+'</td><td class="dn">'+fmt(s.max_dd_pct)+'%</td><td>'+s.n+'</td><td>'+fmt(s.avg_hold)+'日</td><td>'+fmt(s.avg_ret_pct)+'%</td><td>'+(oos?fmt(oos.win_rate,1)+'% / '+oos.n+'笔':'—')+'</td></tr>'}).join('');
$('pkBox').innerHTML='<div style="overflow-x:auto"><table><thead><tr><th>策略</th><th>累计%</th><th>年化%</th><th>胜率</th><th>盈亏比</th><th>最大回撤</th><th>交易次数</th><th>平均持股</th><th>单笔均益</th><th>样本外胜率/次数</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
var e=(SH.results.E||{})['标准']||{};
if(e.segments)$('pkSeg').innerHTML='<p class="note">E策略分段：'+Object.keys(e.segments).map(function(k){var s=e.segments[k];return k+' '+s.n+'笔 胜率'+fmt(s.win_rate,1)+'% 单笔均益'+sgn(s.avg_ret_pct)+'%'}).join(' · ')
+'<br>月度收益：'+Object.keys(e.monthly||{}).map(function(k){return k+' '+sgn(e.monthly[k])+'%'}).join(' · ')
+'<br>盈亏分布：&gt;5% '+(e.dist?e.dist.gt5:0)+'笔 · 0~5% '+(e.dist?e.dist['0_5']:0)+'笔 · -5~0% '+(e.dist?e.dist.m5_0:0)+'笔 · &lt;-5% '+(e.dist?e.dist.lt_m5:0)+'笔 · 连盈'+e.max_consec_win+' 连亏'+e.max_consec_loss+' · 成本合计约'+fmt(e.cost_pct_total)+'% · 同期沪深300 '+sgn(e.bench_pct||0)+'%</p>';
var tr=e.trades_sample||[];
$('pkTrades').innerHTML=tr.slice().reverse().map(function(x){return '<tr><td>'+x.buy_date+'</td><td>'+esc(x.name)+' <small class="mut">'+x.code+'</small></td><td>'+fmt(x.buy)+'</td><td>'+x.exit_date+'</td><td class="'+cls(x.ret_pct)+'">'+sgn(x.ret_pct)+'</td><td>'+x.hold_days+'</td><td class="mut">'+esc(x.reason)+'</td></tr>'}).join('');
var c=chart('pkChart');if(c&&e.curve)c.setOption({backgroundColor:'transparent',legend:{textStyle:{color:'#98a2ba'}},tooltip:{trigger:'axis'},
xAxis:{type:'category',data:e.curve.map(function(_,i){return i}),axisLabel:{color:'#98a2ba'}},
yAxis:[{scale:true,axisLabel:{color:'#98a2ba'}},{scale:true,axisLabel:{color:'#98a2ba'}}],
series:[{name:'E策略净值',type:'line',data:e.curve,showSymbol:false,smooth:true,lineStyle:{color:'#d4af37'}},
{name:'回撤%',type:'line',yAxisIndex:1,data:e.dd_curve,showSymbol:false,lineStyle:{color:'#2fbf71'}}]})}
function localToday(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function holdList(){try{return JSON.parse(localStorage.getItem('bb-holdings')||'[]')}catch(e){return[]}}
function saveHold(h){localStorage.setItem('bb-holdings',JSON.stringify(h))}
function tradeDays(from,to){var d=new Date(from),e=new Date(to),n=0;while(d<=e){var w=d.getDay();if(w>=1&&w<=5)n++;d.setDate(d.getDate()+1)}return n}
function addTradeDays(from,n){var d=new Date(from),added=0;while(added<n){d.setDate(d.getDate()+1);var w=d.getDay();if(w>=1&&w<=5)added++}return d.toISOString().slice(0,10)}
function holdHtml(){return '<section class="mod" id="mod-hold"><h2 class="sec">持股<span>管理</span> <small>2-3日短线持仓 · 保存在本机浏览器</small></h2>'
+'<div class="card"><div class="ctl"><input id="hCode" placeholder="6位代码" maxlength="6" style="width:110px">'
+'<input id="hDate" type="date"><input id="hPrice" type="number" step="0.01" placeholder="买入价" style="width:110px">'
+'<input id="hShares" type="number" placeholder="股数" style="width:100px">'
+'<input id="hTp" type="number" step="0.01" placeholder="止盈价" style="width:110px">'
+'<input id="hSl" type="number" step="0.01" placeholder="止损价" style="width:110px">'
+'<button class="btn" onclick="addHold()">添加持仓</button></div>'
+'<p class="note">持有天数按交易日计算（跳过周末，节假日为近似）。预计退出=买入后第2个交易日（第3个交易日含买入日时间退出）。</p><div id="holdBox"></div></div></section>'}
function prefillHold(code,buy,tp,sl){closeModal();go('hold');$('hCode').value=code;$('hPrice').value=buy;$('hTp').value=tp;$('hSl').value=sl;$('hDate').value=localToday();toast('已预填交易计划，填股数后添加')}
function addHold(){var code=$('hCode').value.trim(),date=$('hDate').value,price=parseFloat($('hPrice').value),shares=parseInt($('hShares').value);
if(!/^\d{6}$/.test(code)||!date||!(price>0)||!(shares>0)){toast('请填完整：代码/日期/买入价/股数');return}
var plan=SH.plans.find(function(p){return p.code===code});
var h=holdList();h.push({code:code,name:plan?plan.name:code,date:date,price:price,shares:shares,
tp:parseFloat($('hTp').value)||(plan?plan.tp1:0),sl:parseFloat($('hSl').value)||(plan?plan.stop:0),sold:false});
saveHold(h);renderHold();toast('已添加持仓 '+code)}
function renderHold(){var box=$('holdBox');if(!box)return;var h=holdList();var today=localToday();
if(!h.length){box.innerHTML='<p class="note">暂无持仓。在「今日交易策略」点股票可一键预填，或上方手动录入。</p>';return}
box.innerHTML='<div style="overflow-x:auto"><table><thead><tr><th>股票</th><th>买入</th><th>现价</th><th>持有交易日</th><th>浮动盈亏</th><th>止盈/止损</th><th>风险等级</th><th>预计退出</th><th>操作</th></tr></thead><tbody>'
+h.map(function(x,i){var plan=SH.plans.find(function(p){return p.code===x.code});
var cur=(window.LIVE&&window.LIVE[x.code])||(plan?plan.price:x.price);
var days=x.sold?tradeDays(x.date,x.soldDate||today):tradeDays(x.date,today);
var pnl=(cur-x.price)*x.shares,pnlPct=(cur/x.price-1)*100;
var risk=x.sold?'已卖出':(x.sl&&cur<=x.sl?'高·已破止损':days>=3?'高·到期退出':(x.tp&&cur>=x.tp?'中·达止盈评估':'低'));
return '<tr><td><b>'+esc(x.name)+'</b><br><small class="mut">'+x.code+'</small></td><td>'+x.date+'<br>¥'+fmt(x.price)+' × '+x.shares+'</td>'
+'<td>¥'+fmt(cur)+'</td><td>'+days+'日</td><td class="'+cls(pnl)+'">'+sgn(pnl)+'元<br><small>'+sgn(pnlPct)+'%</small></td>'
+'<td><span class="up">¥'+fmt(x.tp)+'</span> / <span class="dn">¥'+fmt(x.sl)+'</span></td>'
+'<td class="'+(risk.indexOf('高')===0?'org':'')+'">'+risk+'</td><td>'+addTradeDays(x.date,2)+'</td>'
+'<td>'+(x.sold?'<span class="mut">已卖出</span>':'<button class="btn2" onclick="sellHold('+i+')">标记卖出</button>')+' <button class="btn2" onclick="delHold('+i+')">删除</button></td></tr>'}).join('')
+'</tbody></table></div><p class="note">现价为盘中5秒刷新价（新浪延迟行情）（休市为收盘价）；T+1当日买入不能卖出，止损触发无法成交时继续跟踪。</p>'}
function sellHold(i){var h=holdList();h[i].sold=true;h[i].soldDate=localToday();saveHold(h);renderHold()}
function delHold(i){var h=holdList();h.splice(i,1);saveHold(h);renderHold()}
