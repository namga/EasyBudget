const $=s=>document.querySelector(s);
const storeKey='easybudget_v1';
const today=new Date();
const isoToday=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const monthNow=()=>isoToday().slice(0,7);
const defaultData={transactions:[],budgets:{},budgetPlans:{},goals:[],settings:{theme:'sage',wallpaper:'garden',language:'en',currency:'USD',reminders:false,reminderTime:'20:00',hideBalance:false,loginPasswordSalt:'',loginPasswordHash:''}};
let data=loadData(),currentTab='home',txFilter='all',navigationStack=[];
function loadData(){try{const loaded=JSON.parse(localStorage.getItem(storeKey)||'{}');return {...structuredClone(defaultData),...loaded,budgetPlans:loaded.budgetPlans||{},settings:{...structuredClone(defaultData.settings),...(loaded.settings||{})}}}catch{return structuredClone(defaultData)}}
function save(){localStorage.setItem(storeKey,JSON.stringify(data));render()}
const themes={sage:{name:'Vườn dịu êm',bg:'#edf5ec',surface:'#fffefa',text:'#26382d',muted:'#78857a',primary:'#4e8761',soft:'#dcebdc',accent:'#f2bd72'},ocean:{name:'Đại dương',bg:'#eaf4fb',surface:'#ffffff',text:'#20364a',muted:'#72889a',primary:'#347da4',soft:'#d9edf8',accent:'#f4c76b'},lavender:{name:'Oải hương',bg:'#f3effb',surface:'#fffaff',text:'#3d3150',muted:'#887b98',primary:'#8665aa',soft:'#e9def7',accent:'#f4c7df'},sunset:{name:'Hoàng hôn',bg:'#fff1e8',surface:'#fffdfa',text:'#49352e',muted:'#9b8174',primary:'#c76d4c',soft:'#f9dfd0',accent:'#f3c76b'},midnight:{name:'Đêm yên bình',bg:'#17212b',surface:'#222e3a',text:'#eef4f4',muted:'#a2b1bc',primary:'#74bca2',soft:'#30483f',accent:'#f0c36a'}};
const wallpapers={garden:{name:'Khu vườn',css:'radial-gradient(ellipse at 15% 0%,#dcefdc 0,transparent 45%)'},sky:{name:'Trời xanh',css:'radial-gradient(ellipse at 85% 0%,#cbe9fb 0,transparent 48%)'},sunrise:{name:'Bình minh',css:'radial-gradient(ellipse at 10% 0%,#ffe0c9 0,transparent 48%)'},petals:{name:'Cánh hoa',css:'radial-gradient(ellipse at 90% 10%,#f3d9ee 0,transparent 45%)'},plain:{name:'Tối giản',css:'none'}};
const quotes=[
['Hành trình vạn dặm bắt đầu từ một bước nhỏ.','Lão Tử'],['Đừng tiết kiệm những gì còn lại sau khi chi tiêu; hãy chi tiêu những gì còn lại sau khi tiết kiệm.','Warren Buffett'],['Bạn không cần giàu có để bắt đầu, nhưng cần bắt đầu để xây dựng sự giàu có.','Zig Ziglar'],['Tiến bộ nhỏ mỗi ngày sẽ tạo nên kết quả lớn.','Khuyết danh'],['Hãy để tiền làm việc cho mục tiêu của bạn, không phải ngược lại.','EasyBudget'],['Sự bình yên tài chính bắt đầu từ những lựa chọn có ý thức.','Khuyết danh'],['Mỗi đồng được dành dụm là một lời hứa với tương lai.','EasyBudget'],['Đừng so sánh chương 1 của mình với chương 20 của người khác.','Khuyết danh'],['Kỷ luật hôm nay là tự do ngày mai.','Khuyết danh'],['Sống đủ đầy không phải có tất cả, mà là biết điều gì quan trọng.','Khuyết danh']];
const nudges=[
['😄','Ví tiền không biết nói, nhưng số dư đang gửi một ánh mắt cầu cứu.'],['🛍️','Món đồ giảm giá vẫn là một khoản chi nếu bạn không cần nó nhé!'],['☕','Ly cà phê thứ ba có thể là tình yêu, cũng có thể là một dòng trong báo cáo chi tiêu.'],['🐢','Tiết kiệm chậm cũng được. Rùa vẫn về đích mà!'],['🧠','Trước khi bấm mua: mình cần nó, hay chỉ cần dopamine?'],['🌱','Một khoản nhỏ hôm nay, một cái thở phào trong tương lai.'],['💸','Tiền có cánh thật đấy — ghi lại để biết nó bay đi đâu nha.'],['🍜','Ăn ngon là hạnh phúc. Ăn ngon trong ngân sách là hạnh phúc có kế hoạch.']];
const categories={food:['🍜','Ăn uống'],transport:['🛵','Di chuyển'],home:['🏠','Nhà cửa'],shopping:['🛍️','Mua sắm'],health:['🩺','Sức khỏe'],fun:['🎮','Giải trí'],coffee:['☕','Cà phê'],salary:['💼','Lương'],other:['✨','Khác']};
function money(n){let c=data.settings.currency||'USD';try{return new Intl.NumberFormat(data.settings.language==='vi'?'vi-VN':'en-US',{style:'currency',currency:c,maximumFractionDigits:0}).format(n)}catch{return `${n.toLocaleString()} ${c}`}}
function amountValue(input){return Number(String(input?.value??'').replace(/[^0-9]/g,''))||0}
function formatAmountInput(input){if(!input)return;input.inputMode='numeric';input.autocomplete='off';input.addEventListener('input',()=>{const digits=input.value.replace(/[^0-9]/g,'');input.value=digits?new Intl.NumberFormat(data.settings.language==='vi'?'vi-VN':'en-US',{maximumFractionDigits:0}).format(Number(digits)):'';});if(input.value){const digits=input.value.replace(/[^0-9]/g,'');input.value=digits?new Intl.NumberFormat(data.settings.language==='vi'?'vi-VN':'en-US',{maximumFractionDigits:0}).format(Number(digits)):''}}
function bindAmountInputs(root=document){root.querySelectorAll('[data-money-input]').forEach(formatAmountInput)}
function amountError(message){alert(message||'Vui lòng nhập số tiền hợp lệ bằng số nguyên lớn hơn 0.');}
function txMonth(t){return (t.date||'').slice(0,7)}
function selectedTx(){return data.transactions.filter(t=>txMonth(t)===($('#monthPicker').value||monthNow()))}
function applyTheme(){let t=themes[data.settings.theme]||themes.sage;let r=document.documentElement;r.style.setProperty('--bg',t.bg);r.style.setProperty('--surface',t.surface);r.style.setProperty('--text',t.text);r.style.setProperty('--muted',t.muted);r.style.setProperty('--primary',t.primary);r.style.setProperty('--primary-soft',t.soft);r.style.setProperty('--accent',t.accent);r.style.setProperty('--wallpaper',(wallpapers[data.settings.wallpaper]||wallpapers.garden).css);document.documentElement.lang=data.settings.language==='vi'?'vi':'en';}
function tr(key){const dict={vi:{hello:'CHÀO BẠN, HÔM NAY THẾ NÀO?',balance:'SỐ DƯ HIỆN TẠI',income:'Thu nhập',expense:'Chi tiêu',dailyQuote:'LỜI NHẮN HÔM NAY',overview:'Tổng quan tháng',monthlyBudget:'Ngân sách tháng',savingsGoal:'Mục tiêu tiết kiệm',setBudget:'Đặt ngân sách →',addGoal:'Thêm mục tiêu +',recent:'Giao dịch gần đây',seeAll:'Xem tất cả',addTransaction:'Thêm giao dịch',friendlyReminder:'Một lời nhắc thân thiện',home:'Trang chủ',transactions:'Giao dịch',goals:'Mục tiêu',customize:'Tùy chỉnh'},en:{hello:'HEY THERE, HOW IS TODAY?',balance:'CURRENT BALANCE',income:'Income',expense:'Expenses',dailyQuote:'TODAY’S THOUGHT',overview:'Monthly overview',monthlyBudget:'Monthly budget',savingsGoal:'Savings goals',setBudget:'Set budget →',addGoal:'Add goal +',recent:'Recent transactions',seeAll:'See all',addTransaction:'Add transaction',friendlyReminder:'A friendly reminder',home:'Home',transactions:'Activity',goals:'Goals',customize:'Themes'}};return (dict[data.settings.language]||dict.vi)[key]||key}
const englishPhrases={
'Vườn dịu êm':'Gentle garden','Đại dương':'Ocean','Oải hương':'Lavender','Hoàng hôn':'Sunset','Đêm yên bình':'Quiet night',
'Khu vườn':'Garden','Trời xanh':'Blue sky','Bình minh':'Sunrise','Cánh hoa':'Petals','Tối giản':'Minimal',
'Phân tích chi tiêu':'Spending analysis','Thống kê →':'Statistics →','Lịch':'Calendar','Tháng':'Month',
'Chưa đặt':'Not set','Tạo giới hạn chi tiêu phù hợp với bạn':'Set a spending limit that works for you','Xem phân bổ đã lưu →':'View saved allocation →',
'Mỗi khoản nhỏ đều đáng quý':'Every little bit counts','mục tiêu đang theo đuổi':'goals in progress','Sắp chạm giới hạn ngân sách rồi — mình cùng chậm lại một nhịp nhé!':'You are close to your budget limit — consider slowing down.',
'Giao dịch gần đây':'Recent transactions','Thêm giao dịch đầu tiên để hiểu dòng tiền của bạn nhé!':'Add your first transaction to understand your cash flow.',
'Không có giao dịch phù hợp.':'No matching transactions.','Tất cả giao dịch':'All transactions','Tất cả':'All','Chi tiêu':'Expenses','Thu nhập':'Income',
'Mục tiêu tiết kiệm':'Savings goals','Thêm mục tiêu':'Add a goal','Chọn một ước mơ, rồi chia nhỏ thành những bước có thể làm được.':'Choose a dream and break it into achievable steps.',
'Góp tiết kiệm':'Add savings','Xóa':'Delete','Mục tiêu':'Goals','Tên mục tiêu':'Goal name','Số tiền mục tiêu':'Target amount','Đã tiết kiệm':'Saved so far','Ngày mong muốn đạt được':'Target date','Tạo mục tiêu':'Create goal',
'Tùy chỉnh không gian của bạn':'Customize your space','Tùy chỉnh':'Customize','🎨 Bảng màu':'🎨 Color theme','Chọn sắc màu hợp tâm trạng của bạn.':'Choose a color to match your mood.','🖼️ Ảnh nền trang trí':'🖼️ Background','Những lớp màu nhẹ nhàng, không làm rối nội dung.':'Soft color accents that keep the screen clear.','🌐 Ngôn ngữ':'🌐 Language',
'💱 Đơn vị tiền tệ':'💱 Currency','Đổi đơn vị chỉ đổi cách hiển thị, không quy đổi tỷ giá.':'Changing the currency changes display only; no exchange rate is applied.',
'🔔 Nhắc nhở tiết kiệm':'🔔 Savings reminders','Cho phép thông báo nếu trình duyệt hỗ trợ. Có thể cần cấp quyền.':'Enable notifications if supported. Permission may be required.',
'Giờ nhắc mỗi ngày':'Daily reminder time','Tắt nhắc nhở':'Turn off reminders','Bật nhắc nhở':'Turn on reminders','Trên Android, nhắc nhở hoạt động qua thông báo hệ thống khi đã cấp quyền. Trên web, trình duyệt có thể giới hạn thông báo khi đóng.':'On Android, reminders use system notifications after permission is granted. Browsers may limit notifications when closed.',
'🔒 Mật khẩu đăng nhập ứng dụng':'🔒 App lock password','Khóa EasyBudget khi mở ứng dụng. Mật khẩu được lưu dưới dạng mã băm, không lưu mật khẩu gốc.':'Lock EasyBudget when it opens. Your password is stored as a hash, never as plain text.',
'Đổi mật khẩu ứng dụng':'Change app password','Đặt mật khẩu ứng dụng':'Set app password','Tắt mật khẩu đăng nhập':'Turn off app lock',
'Nếu quên mật khẩu, bạn cần xóa dữ liệu ứng dụng hoặc khôi phục theo quy trình quản lý dữ liệu của thiết bị. Hãy giữ backup mã hóa riêng.':'If you forget your password, clear app data or use your device recovery process. Keep your encrypted backup safe.',
'🔐 Sao lưu dữ liệu mã hóa':'🔐 Encrypted backup','Xuất bản sao được mã hóa bằng mật khẩu hoặc khôi phục từ tệp backup.':'Export a password-encrypted copy or restore from a backup file.',
'Xuất backup mã hóa':'Export encrypted backup','Nhập backup mã hóa':'Import encrypted backup','Không gửi dữ liệu lên máy chủ. Hãy giữ mật khẩu backup an toàn.':'Your data is not sent to a server. Keep your backup password safe.',
'🧹 Dữ liệu trên thiết bị':'🧹 On-device data','Xóa toàn bộ giao dịch, ngân sách và mục tiêu trên thiết bị này.':'Delete all transactions, budgets, and goals from this device.','Xóa dữ liệu cục bộ':'Clear local data',
'Thêm giao dịch':'Add transaction','💸 Chi tiêu':'💸 Expense','💚 Thu nhập':'💚 Income','📷 Thêm từ ảnh':'📷 Add from image',
'Số tiền':'Amount','Nội dung':'Description','Danh mục':'Category','Ngày':'Date','Lưu giao dịch':'Save transaction','Ăn uống':'Food','Di chuyển':'Transport','Nhà cửa':'Home','Mua sắm':'Shopping','Sức khỏe':'Health','Giải trí':'Entertainment','Cà phê':'Coffee','Lương':'Salary','Khác':'Other',
'Ngân sách & phân bổ thông minh':'Budget & smart allocation','Tổng ngân sách chi tiêu (VND)':'Total spending budget (VND)','Tạo gợi ý phân bổ':'Create allocation suggestion',
'Gợi ý phân bổ ngân sách':'Budget allocation suggestion','Ngân sách tháng':'Monthly budget','Hạn mức (VND)':'Limit (VND)','Thiết yếu':'Needs','Linh hoạt':'Wants','Lưu phân bổ ngân sách':'Save budget allocation','Tính lại gợi ý':'Recalculate suggestion','Khôi phục gợi ý':'Reset suggestion',
'Thống kê thu chi':'Income and spending statistics','Theo tuần':'Weekly','Theo tháng':'Monthly','Tổng thu':'Total income','Tổng chi':'Total spending','Chênh lệch':'Balance','Giao dịch':'Transactions',
'Chụp hóa đơn':'Take receipt photo','Chọn ảnh hóa đơn / chuyển khoản':'Choose receipt or transfer image','Đọc thông tin từ ảnh':'Read image details','Xóa ảnh':'Remove image','Ví dụ: 250.000':'Example: 250,000','Ví dụ: Ăn trưa, chuyển khoản tiền điện':'Example: Lunch, electricity bill',
'Giờ nhắc mỗi ngày':'Daily reminder time','Mở khóa EasyBudget':'Unlock EasyBudget','Nhập mật khẩu để tiếp tục quản lý tài chính.':'Enter your password to continue managing your finances.','Mật khẩu ứng dụng':'App password','Mở khóa':'Unlock',
'CHÀO BẠN, HÔM NAY THẾ NÀO?':'HEY THERE, HOW IS TODAY?','SỐ DƯ HIỆN TẠI':'CURRENT BALANCE','LỜI NHẮN HÔM NAY':'TODAY’S THOUGHT','Một lời nhắc thân thiện':'A friendly reminder','Tổng quan tháng':'Monthly overview','Đặt ngân sách →':'Set budget →','Xem tất cả':'See all','Trang chủ':'Home','Thêm giao dịch':'Add transaction',
'Hành trình vạn dặm bắt đầu từ một bước nhỏ.':'A journey of a thousand miles begins with a single step.','Đừng tiết kiệm những gì còn lại sau khi chi tiêu; hãy chi tiêu những gì còn lại sau khi tiết kiệm.':'Do not save what is left after spending; spend what is left after saving.','Bạn không cần giàu có để bắt đầu, nhưng cần bắt đầu để xây dựng sự giàu có.':'You do not have to be rich to start, but you must start to build wealth.','Tiến bộ nhỏ mỗi ngày sẽ tạo nên kết quả lớn.':'Small daily progress adds up to big results.','Hãy để tiền làm việc cho mục tiêu của bạn, không phải ngược lại.':'Let your money work for your goals, not the other way around.','Sự bình yên tài chính bắt đầu từ những lựa chọn có ý thức.':'Financial peace starts with mindful choices.','Mỗi đồng được dành dụm là một lời hứa với tương lai.':'Every dollar saved is a promise to your future.','Đừng so sánh chương 1 của mình với chương 20 của người khác.':'Do not compare your chapter one to someone else’s chapter twenty.','Kỷ luật hôm nay là tự do ngày mai.':'Discipline today means freedom tomorrow.','Sống đủ đầy không phải có tất cả, mà là biết điều gì quan trọng.':'A full life is not having everything; it is knowing what matters.',
'Ví tiền không biết nói, nhưng số dư đang gửi một ánh mắt cầu cứu.':'Your wallet cannot talk, but your balance is asking for help.','Món đồ giảm giá vẫn là một khoản chi nếu bạn không cần nó nhé!':'A sale is still a purchase if you do not need it.','Ly cà phê thứ ba có thể là tình yêu, cũng có thể là một dòng trong báo cáo chi tiêu.':'A third coffee may be love, or another line in your spending report.','Tiết kiệm chậm cũng được. Rùa vẫn về đích mà!':'Saving slowly is fine. The tortoise still crossed the finish line!','Trước khi bấm mua: mình cần nó, hay chỉ cần dopamine?':'Before you buy: do you need it, or just a dopamine hit?','Một khoản nhỏ hôm nay, một cái thở phào trong tương lai.':'A little saved today means more peace of mind tomorrow.','Tiền có cánh thật đấy — ghi lại để biết nó bay đi đâu nha.':'Money really does fly — track it to see where it goes.','Ăn ngon là hạnh phúc. Ăn ngon trong ngân sách là hạnh phúc có kế hoạch.':'Good food is happiness. Good food within budget is planned happiness.',
'Thêm giao dịch chi tiêu để xem danh mục nổi bật.':'Add expenses to see your top categories.','Thêm giao dịch để xem biểu đồ của bạn.':'Add transactions to see your chart.','Ăn uống':'Food','Giao dịch gần đây':'Recent transactions','Lịch dòng tiền':'Cash flow calendar','Chưa có giao dịch nào trong tháng này.':'No transactions this month.','Hãy nhập số tiền lớn hơn 0':'Enter an amount greater than 0'
};
function translateEnglishText(value){
 const trimmed=value.trim();if(englishPhrases[trimmed])return value.replace(trimmed,englishPhrases[trimmed]);
 let translated=value;
 for(const [vi,en] of Object.entries(englishPhrases).sort((a,b)=>b[0].length-a[0].length))if(vi.length>5)translated=translated.replaceAll(vi,en);
 return translated;
}
function applyLanguage(root=document){
 root.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=tr(el.dataset.i18n));
 const english=data.settings.language==='en';
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode,parent=node.parentElement;
  if(!parent||parent.closest('[data-i18n],script,style'))continue;
  if(node.__easyBudgetOriginalText===undefined)node.__easyBudgetOriginalText=node.nodeValue;
  node.nodeValue=english?translateEnglishText(node.__easyBudgetOriginalText):node.__easyBudgetOriginalText;
 }
 root.querySelectorAll('input[placeholder],button[aria-label],input[aria-label],textarea[placeholder]').forEach(el=>{
  for(const attr of ['placeholder','aria-label']){
   if(!el.hasAttribute(attr))continue;const key='__easyBudgetOriginal_'+attr;
   if(el[key]===undefined)el[key]=el.getAttribute(attr);
   el.setAttribute(attr,english?translateEnglishText(el[key]):el[key]);
  }
 });
}
function syncNativeReminder(){try{if(window.EasyBudgetNative&&window.EasyBudgetNative.scheduleDailyReminder){let parts=(data.settings.reminderTime||'20:00').split(':').map(Number);window.EasyBudgetNative.scheduleDailyReminder(parts[0]||20,parts[1]||0,!!data.settings.reminders)}}catch(e){}}
function render(){syncNativeReminder();applyTheme();applyLanguage();$('#monthPicker').value=$('#monthPicker').value||monthNow();const list=selectedTx();let income=list.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0),expense=list.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);$('#balanceValue').textContent=data.settings.hideBalance?'••••••':money(income-expense);$('#incomeValue').textContent=money(income);$('#expenseValue').textContent=money(expense);let monthKey=$('#monthPicker').value;let budget=Number(data.budgets[monthKey]||0);$('#budgetValue').textContent=budget?money(budget):'Chưa đặt';$('#budgetProgress').style.width=budget?Math.min(100,expense/budget*100)+'%':'0%';$('#budgetCaption').textContent=budget?`${money(Math.max(0,budget-expense))} còn lại · ${Math.round(expense/budget*100)}% đã dùng`:'Tạo giới hạn chi tiêu phù hợp với bạn';const viewPlanBtn=$('#viewBudgetPlanBtn');viewPlanBtn.hidden=!(budget&&data.budgetPlans[monthKey]);viewPlanBtn.textContent='Xem phân bổ đã lưu →';let goalSum=data.goals.reduce((s,g)=>s+Number(g.saved||0),0);$('#savingsTotal').textContent=money(goalSum);$('#savingsCaption').textContent=data.goals.length?`${data.goals.length} mục tiêu đang theo đuổi`:'Mỗi khoản nhỏ đều đáng quý';let day=Math.floor((new Date(isoToday())-new Date(new Date().getFullYear(),0,0))/86400000);let q=quotes[day%quotes.length];$('#quoteText').textContent=q[0];$('#quoteAuthor').textContent='— '+q[1];let n=nudges[day%nudges.length];$('#nudgeEmoji').textContent=n[0];$('#nudgeText').textContent=budget&&expense>budget*.8?'Sắp chạm giới hạn ngân sách rồi — mình cùng chậm lại một nhịp nhé!':n[1];renderTransactions(list.slice().sort((a,b)=>(b.date+b.created).localeCompare(a.date+a.created)).slice(0,5));renderMiniAnalytics(list,expense);applyLanguage();}
function renderTransactions(list){let el=$('#transactionList');if(!list.length){el.innerHTML='<div class="empty">🌷<br>Chưa có giao dịch nào trong tháng này.<br>Thêm giao dịch đầu tiên để hiểu dòng tiền của bạn nhé!</div>';return}el.innerHTML=list.map(t=>{let c=categories[t.category]||categories.other;return `<div class="transaction"><div class="tx-icon">${c[0]}</div><div class="tx-main"><strong>${esc(t.note||c[1])}</strong><small>${esc(t.date)} · ${c[1]}</small></div><div class="tx-amount ${t.type}">${t.type==='income'?'+':'−'}${money(t.amount)}</div></div>`}).join('')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openModal(title,html){$('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;$('#modalBackdrop').hidden=false;applyLanguage($('#modalBackdrop'));$('#modalBackdrop').scrollTop=0}
function closeModal(){$('#modalBackdrop').hidden=true}
function field(label,id,type='text',value='',attrs=''){return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}" ${attrs}></div>`}
function loadOcrEngine(){
 return new Promise((resolve,reject)=>{
  if(window.Tesseract){resolve(window.Tesseract);return}
  const existing=document.querySelector('script[data-tesseract-loader]');
  if(existing){existing.addEventListener('load',()=>resolve(window.Tesseract),{once:true});existing.addEventListener('error',()=>reject(new Error('Không tải được công cụ OCR')),{once:true});return}
  const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.dataset.tesseractLoader='1';s.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(new Error('OCR chưa sẵn sàng'));s.onerror=()=>reject(new Error('Không tải được công cụ OCR. Hãy kiểm tra kết nối mạng.'));document.head.appendChild(s);
 });
}
function guessReceiptFields(text){
 const lines=text.split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
 const amountLines=[];
 for(const line of lines){
  if(/\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2})\b/.test(line)) continue;
  const matches=[...line.matchAll(/(?:\d{1,3}(?:[.,\s]\d{3})+|\d{4,})(?:\s*(?:đ|đồng|vnd|vnđ))?/gi)];
  for(const m of matches){const digits=m[0].replace(/\D/g,'');const n=Number(digits);if(n>0&&n<=1000000000000){let score=0;if(/tổng|thanh toán|số tiền|amount|total|chuyển|giao dịch|thành công|tiền hàng|cần trả/i.test(line))score+=10;if(/số dư|số dư cuối|balance|khả dụng|trước giao dịch|sau giao dịch/i.test(line))score-=8;if(/vnd|vnđ|đồng|đ\b/i.test(line))score+=3;amountLines.push({n,score,line});}}
 }
 amountLines.sort((a,b)=>b.score-a.score);
 let amount=amountLines.length?amountLines[0].n:null;
 // Prefer explicit transaction date; convert to ISO date for the date input.
 let date='';
 for(const line of lines){let m=line.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/);if(m){const d=+m[1],mo=+m[2],y=+m[3];if(d>=1&&d<=31&&mo>=1&&mo<=12){date=`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;break;}}}
 let note='';
 const candidates=lines.filter(x=>/(chuyển khoản|thanh toán|mua hàng|hóa đơn|hoá đơn|đơn hàng|tại |cửa hàng|gửi tiền|nhận tiền|payment|transfer|merchant)/i.test(x)&&!/(thành công|mã giao dịch|số dư|ngày giao dịch)/i.test(x));
 if(candidates.length)note=candidates[0].slice(0,100);
 return {amount,date,note,lines};
}
function transactionForm(){
 openModal('Thêm giao dịch',`<div class="segmented"><button class="selected" data-type="expense">💸 Chi tiêu</button><button data-type="income">💚 Thu nhập</button></div>
 <section class="image-import-card"><strong>📷 Thêm từ ảnh</strong><p class="helper">Chụp hóa đơn hoặc chọn ảnh màn hình chuyển khoản. EasyBudget sẽ đọc thử thông tin để bà kiểm tra trước khi lưu.</p><div class="image-import-actions"><button type="button" class="secondary-btn" id="takeReceiptPhoto">📸 Chụp hóa đơn</button><button type="button" class="secondary-btn" id="chooseTransferImage">🖼️ Chọn ảnh hóa đơn / chuyển khoản</button></div><input id="receiptCameraInput" type="file" accept="image/*" capture="environment" hidden><input id="receiptGalleryInput" type="file" accept="image/*" hidden><div id="receiptPreviewWrap" hidden><img id="receiptPreview" alt="Ảnh hóa đơn hoặc chuyển khoản" class="receipt-preview"><div class="image-import-actions"><button type="button" class="primary-btn" id="runReceiptOcr">🔎 Đọc thông tin từ ảnh</button><button type="button" class="secondary-btn" id="removeReceiptImage">Xóa ảnh</button></div></div><p class="helper" id="receiptOcrStatus" aria-live="polite"></p></section>
 <form id="txForm" novalidate>${field('Số tiền','txAmount','text','','data-money-input inputmode="numeric" placeholder="Ví dụ: 250.000" required')}${field('Nội dung','txNote','text','','placeholder="Ví dụ: Ăn trưa, chuyển khoản tiền điện" required')}<div class="form-grid"><div class="field"><label for="txCategory">Danh mục</label><select id="txCategory">${Object.entries(categories).map(([k,v])=>`<option value="${k}">${v[0]} ${v[1]}</option>`).join('')}</select></div>${field('Ngày','txDate','date',isoToday(),'required')}</div><button class="primary-btn">Lưu giao dịch</button></form>`);
 bindAmountInputs($('#txForm'));let type='expense',selectedImage=null,previewUrl=null;
 document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{type=b.dataset.type;document.querySelectorAll('[data-type]').forEach(x=>x.classList.toggle('selected',x===b))});
 $('#takeReceiptPhoto').onclick=()=>$('#receiptCameraInput').click();$('#chooseTransferImage').onclick=()=>$('#receiptGalleryInput').click();
 const handleImage=e=>{const file=e.target.files&&e.target.files[0];if(!file)return;if(!file.type.startsWith('image/')){alert('Vui lòng chọn tệp hình ảnh.');return}selectedImage=file;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(file);$('#receiptPreview').src=previewUrl;$('#receiptPreviewWrap').hidden=false;$('#receiptOcrStatus').textContent='Đã chọn ảnh. Bấm “Đọc thông tin từ ảnh” để nhận diện; hãy kiểm tra lại số tiền trước khi lưu.';};
 $('#receiptCameraInput').onchange=handleImage;$('#receiptGalleryInput').onchange=handleImage;
 $('#removeReceiptImage').onclick=()=>{selectedImage=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;$('#receiptPreview').removeAttribute('src');$('#receiptPreviewWrap').hidden=true;$('#receiptCameraInput').value='';$('#receiptGalleryInput').value='';$('#receiptOcrStatus').textContent='Đã xóa ảnh.'};
 $('#runReceiptOcr').onclick=async()=>{if(!selectedImage){$('#receiptOcrStatus').textContent='Bà hãy chụp hoặc chọn ảnh trước nhé.';return}const btn=$('#runReceiptOcr');btn.disabled=true;btn.textContent='Đang đọc ảnh…';$('#receiptOcrStatus').textContent='Đang nhận diện chữ. Lần đầu cần kết nối mạng để tải công cụ OCR và dữ liệu ngôn ngữ.';try{const T=await loadOcrEngine();const result=await T.recognize(selectedImage,'vie+eng',{logger:m=>{if(m.status==='recognizing text')$('#receiptOcrStatus').textContent=`Đang đọc ảnh: ${Math.round((m.progress||0)*100)}%`;}});const parsed=guessReceiptFields(result.data.text||'');if(parsed.amount){$('#txAmount').value=String(parsed.amount);$('#txAmount').dispatchEvent(new Event('input',{bubbles:true}));}if(parsed.date)$('#txDate').value=parsed.date;if(parsed.note&&!$('#txNote').value.trim())$('#txNote').value=parsed.note;if(/chuyển khoản|transfer|gửi tiền/i.test(result.data.text||'')){$('[data-type="expense"]').classList.add('selected');$('[data-type="income"]').classList.remove('selected');type='expense';}const found=[parsed.amount?'đã nhận diện số tiền':'chưa nhận diện được số tiền',parsed.date?'đã nhận diện ngày':'chưa nhận diện được ngày',parsed.note?'đã gợi ý nội dung':'chưa nhận diện được nội dung'];$('#receiptOcrStatus').textContent='Đọc ảnh xong: '+found.join('; ')+'. Vui lòng kiểm tra và chỉnh sửa các trường trước khi lưu.';if(!parsed.amount)$('#txAmount').focus();}catch(err){$('#receiptOcrStatus').textContent=(err&&err.message?err.message:'Không đọc được ảnh')+'. Bà có thể nhập số tiền, nội dung và ngày thủ công rồi lưu bình thường.';}finally{btn.disabled=false;btn.textContent='🔎 Đọc thông tin từ ảnh'}};
 $('#txForm').onsubmit=e=>{e.preventDefault();const amount=amountValue($('#txAmount'));if(!(amount>0)){amountError('Vui lòng nhập số tiền lớn hơn 0, ví dụ: 250.000.');$('#txAmount').focus();return}if(!$('#txNote').value.trim()){alert('Vui lòng nhập nội dung giao dịch.');$('#txNote').focus();return}if(!$('#txDate').value){alert('Vui lòng chọn ngày giao dịch.');return}data.transactions.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),type,amount,note:$('#txNote').value.trim(),category:$('#txCategory').value,date:$('#txDate').value,created:Date.now()});save();if(previewUrl)URL.revokeObjectURL(previewUrl);closeModal()};
}
function budgetForm(){
 const month=$('#monthPicker').value||monthNow();
 openModal('Ngân sách & phân bổ thông minh',`<p class="helper">Nhập hạn mức chi tiêu tháng. EasyBudget sẽ tham khảo lịch sử chi tiêu của bạn để gợi ý giới hạn theo danh mục.</p><form id="budgetForm" novalidate>${field('Tổng ngân sách chi tiêu (VND)','budgetAmount','text',data.budgets[month]||'','data-money-input inputmode="numeric" placeholder="Ví dụ: 10.000.000" required')}<button class="primary-btn">Tạo gợi ý phân bổ</button></form><p class="helper">Nguyên tắc 50/30/20 thường dùng cho thu nhập sau thuế (nhu cầu / mong muốn / tiết kiệm), không phải tỷ lệ bắt buộc cho mọi người. Phân bổ bên dưới sẽ dựa vào ngân sách chi tiêu và thói quen ghi nhận thực tế.</p>`);
 bindAmountInputs($('#budgetForm'));
 $('#budgetForm').onsubmit=e=>{e.preventDefault();const amount=amountValue($('#budgetAmount'));if(!(amount>0)){amountError('Vui lòng nhập tổng ngân sách lớn hơn 0, ví dụ: 10.000.000.');$('#budgetAmount').focus();return}data.budgets[month]=amount;const plan=buildBudgetPlan(month,amount);data.budgetPlans[month]=plan;save();budgetAllocationView(month)};
}
const budgetCategories={
 food:{label:'Ăn uống',icon:'🍜',group:'need',weight:24},
 home:{label:'Nhà cửa & hóa đơn',icon:'🏠',group:'need',weight:22},
 transport:{label:'Di chuyển',icon:'🛵',group:'need',weight:12},
 health:{label:'Sức khỏe',icon:'🩺',group:'need',weight:7},
 shopping:{label:'Mua sắm',icon:'🛍️',group:'want',weight:10},
 coffee:{label:'Cà phê',icon:'☕',group:'want',weight:7},
 fun:{label:'Giải trí',icon:'🎮',group:'want',weight:8},
 other:{label:'Khác',icon:'✨',group:'want',weight:10}
};
function buildBudgetPlan(month,amount){
 const [y,m]=month.split('-').map(Number),start=new Date(y,m-4,1),end=new Date(y,m-1,1);
 const hist={};Object.keys(budgetCategories).forEach(k=>hist[k]=0);
 const history=data.transactions.filter(t=>t.type==='expense'&&t.category!=='salary'&&t.date&&new Date(t.date+'T12:00:00')>=start&&new Date(t.date+'T12:00:00')<end&&hist[t.category]!==undefined);
 history.forEach(t=>hist[t.category]+=Number(t.amount)||0);
 const histTotal=Object.values(hist).reduce((a,b)=>a+b,0),priorTotal=Object.values(budgetCategories).reduce((a,c)=>a+c.weight,0);
 const raw={};Object.entries(budgetCategories).forEach(([k,c])=>{const prior=c.weight/priorTotal;const actual=histTotal?hist[k]/histTotal:prior;raw[k]=amount*(histTotal?actual*.75+prior*.25:prior)});
 const factor=amount/(Object.values(raw).reduce((a,b)=>a+b,0)||1);Object.keys(raw).forEach(k=>raw[k]=Math.floor(raw[k]*factor/1000)*1000);
 const sum=Object.values(raw).reduce((a,b)=>a+b,0);raw.other=(raw.other||0)+(amount-sum);
 return {amount,allocations:raw,updatedAt:new Date().toISOString(),basedOnMonths:histTotal?3:0,historyCount:history.length,historyTotal:histTotal};
}
function buildStarterBudgetPlan(month,amount){
 const totalWeight=Object.values(budgetCategories).reduce((sum,category)=>sum+category.weight,0);
 const allocations={};
 Object.entries(budgetCategories).forEach(([key,category])=>{allocations[key]=Math.floor((amount*category.weight/totalWeight)/1000)*1000;});
 const rounded=Object.values(allocations).reduce((sum,value)=>sum+value,0);
 allocations.other=(allocations.other||0)+(amount-rounded);
 return {amount,allocations,updatedAt:new Date().toISOString(),basedOnMonths:0,historyCount:0,historyTotal:0};
}
function budgetAllocationView(month){
 const plan=data.budgetPlans[month]||buildBudgetPlan(month,Number(data.budgets[month]||0));
 const amount=Number(data.budgets[month]||plan.amount||0),alloc=plan.allocations||{};
 const histMonths=plan.basedOnMonths||0;
 const rows=Object.entries(budgetCategories).map(([k,c])=>`<div class="allocation-row"><div class="allocation-title"><span>${c.icon}</span><strong>${c.label}</strong><small>${c.group==='need'?'Thiết yếu':'Linh hoạt'}</small></div><div class="field"><label for="alloc-${k}">Hạn mức (VND)</label><input class="allocation-input" id="alloc-${k}" data-allocation="${k}" type="text" inputmode="numeric" data-money-input value="${Math.max(0,Number(alloc[k]||0))}"></div><div class="allocation-habit">${histMonths?`Lịch sử ${money(data.transactions.filter(t=>t.type==='expense'&&t.category===k&&t.date.slice(0,7)!==month).slice(-100).reduce((s,t)=>s+t.amount,0))}`:'Chưa đủ lịch sử — dùng mức khởi điểm tham khảo'}</div></div>`).join('');
 openModal('Gợi ý phân bổ ngân sách',`<div class="allocation-summary"><span>Ngân sách tháng</span><strong id="allocationBudgetTotal">${money(amount)}</strong><small id="allocationRemaining"></small></div><div class="allocation-actions"><button class="secondary-btn" id="recalculateAllocation">Tính lại gợi ý</button><button class="secondary-btn" id="resetAllocation">Khôi phục gợi ý</button></div><p id="allocationCalcStatus" role="status" style="margin:0 0 12px;color:var(--muted);font-size:.9rem"></p><div class="allocation-list">${rows}</div><div class="allocation-advice" id="allocationAdvice"></div><div class="budget-sources"><strong>Nguyên tắc tham khảo từ Internet</strong><p>Ưu tiên chi phí thiết yếu, đặt giới hạn cho khoản linh hoạt, và dành phần còn lại cho mục tiêu tiết kiệm nếu ngân sách thu nhập cho phép.</p><a href="https://www.consumerfinance.gov/consumer-tools/educator-tools/youth-financial-education/teach/activities/analyzing-budgets/" target="_blank" rel="noopener">CFPB · Quy tắc 50/30/20 ↗</a><a href="https://www.nerdwallet.com/finance/learn/what-is-a-budget" target="_blank" rel="noopener">NerdWallet · Lập ngân sách theo thói quen ↗</a></div><button class="primary-btn" id="saveAllocation">Lưu phân bổ ngân sách</button>`);
 bindAmountInputs($('#modalBody'));
 const updateSummary=()=>{const vals=[...document.querySelectorAll('[data-allocation]')].map(el=>amountValue(el)),sum=vals.reduce((a,b)=>a+b,0),diff=amount-sum;$('#allocationRemaining').textContent=diff===0?'Đã phân bổ hết ngân sách':diff>0?`Còn chưa phân bổ ${money(diff)}`:`Đang vượt ngân sách ${money(-diff)}`;$('#allocationRemaining').style.color=diff<0?'#d95353':'var(--muted)';let needs=0,wants=0;document.querySelectorAll('[data-allocation]').forEach(el=>{if(budgetCategories[el.dataset.allocation].group==='need')needs+=amountValue(el);else wants+=amountValue(el)});$('#allocationAdvice').textContent=histMonths?`Đề xuất đã kết hợp 75% tỷ trọng chi tiêu gần đây và 25% tỷ trọng khởi điểm để tránh một danh mục bất thường chiếm hết ngân sách. Thiết yếu: ${Math.round(needs/Math.max(1,sum)*100)}% · Linh hoạt: ${Math.round(wants/Math.max(1,sum)*100)}%.`:'Chưa có đủ dữ liệu lịch sử trong các tháng trước. Đây là mức khởi điểm; khi bạn ghi thêm giao dịch, gợi ý sẽ cá nhân hóa hơn.'};
 document.querySelectorAll('[data-allocation]').forEach(el=>el.oninput=updateSummary);
 $('#recalculateAllocation').onclick=()=>{const recalculated=buildBudgetPlan(month,amount);data.budgetPlans[month]=recalculated;save();budgetAllocationView(month);const status=$('#allocationCalcStatus');if(status)status.textContent=recalculated.historyCount?`Đã tính lại từ ${recalculated.historyCount} giao dịch chi tiêu trong 3 tháng trước. Gợi ý đã được cập nhật; bạn có thể chỉnh sửa rồi lưu.`:'Chưa có giao dịch chi tiêu trong 3 tháng trước tháng này. Gợi ý đã được tính lại theo tỷ trọng khởi điểm nên số tiền có thể không đổi.';};
 $('#resetAllocation').onclick=()=>{const reset=buildStarterBudgetPlan(month,amount);data.budgetPlans[month]=reset;save();budgetAllocationView(month);const status=$('#allocationCalcStatus');if(status)status.textContent='Đã khôi phục tỷ trọng khởi điểm cho tất cả danh mục và lưu lại. Gợi ý này không dùng lịch sử chi tiêu.';};
 $('#saveAllocation').onclick=()=>{const allocations={};document.querySelectorAll('[data-allocation]').forEach(el=>allocations[el.dataset.allocation]=amountValue(el));const total=Object.values(allocations).reduce((a,b)=>a+b,0);if(total>amount){if(!confirm(`Tổng phân bổ ${money(total)} vượt ngân sách ${money(amount)}. Vẫn lưu?`))return}data.budgetPlans[month]={amount,allocations,updatedAt:new Date().toISOString(),basedOnMonths:histMonths};save();closeModal();render();alert('Đã lưu phân bổ ngân sách theo danh mục. Bạn có thể mở lại bằng nút “Xem phân bổ đã lưu” trong thẻ Ngân sách tháng.')};
 updateSummary();
}

function goalForm(){openModal('Mục tiêu tiết kiệm',`<form id="goalForm" novalidate>${field('Tên mục tiêu','goalName','text','','placeholder="Ví dụ: Quỹ du lịch" required')}<div class="form-grid">${field('Số tiền mục tiêu','goalTarget','text','','data-money-input inputmode="numeric" placeholder="5.000.000" required')}${field('Đã tiết kiệm','goalSaved','text','0','data-money-input inputmode="numeric" required')}</div>${field('Ngày mong muốn đạt được','goalDate','date','')}<button class="primary-btn">Tạo mục tiêu</button></form>`);bindAmountInputs($('#goalForm'));$('#goalForm').onsubmit=e=>{e.preventDefault();const target=amountValue($('#goalTarget')),saved=amountValue($('#goalSaved'));if(!$('#goalName').value.trim()){alert('Vui lòng nhập tên mục tiêu.');return}if(!(target>0)){amountError('Vui lòng nhập số tiền mục tiêu lớn hơn 0.');return}if(saved>target){if(!confirm('Số tiền đã tiết kiệm đang lớn hơn mục tiêu. Bạn vẫn muốn tiếp tục?'))return}data.goals.push({id:String(Date.now()),name:$('#goalName').value.trim(),target,saved,date:$('#goalDate').value});save();closeModal()}}
function goalsView(){openModal('Mục tiêu tiết kiệm',`<button class="primary-btn" id="goalAddInside">＋ Thêm mục tiêu</button><div id="goalList"></div>`);$('#goalAddInside').onclick=goalForm;let list=$('#goalList');if(!data.goals.length){list.innerHTML='<div class="empty">🌱 Chọn một ước mơ, rồi chia nhỏ thành những bước có thể làm được.</div>';applyLanguage();return}list.innerHTML=data.goals.map(g=>`<div class="goal-card"><div class="goal-top"><div><strong>${esc(g.name)}</strong><br><small>${money(g.saved)} / ${money(g.target)}${g.date?' · Đích đến '+esc(g.date):''}</small></div><strong>${Math.min(100,Math.round(g.saved/g.target*100))}%</strong></div><div class="progress"><span style="width:${Math.min(100,g.saved/g.target*100)}%"></span></div><div class="goal-actions"><button data-add="${g.id}">＋ Góp tiết kiệm</button><button data-delete="${g.id}">Xóa</button></div></div>`).join('');applyLanguage();list.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{let g=data.goals.find(x=>x.id===b.dataset.add);openModal('Góp vào mục tiêu',`<p>${esc(g.name)}</p><form id="contributeForm">${field('Số tiền muốn góp','contribution','text','','data-money-input inputmode="numeric" placeholder="100.000" required')}<button class="primary-btn">Cập nhật</button></form>`);bindAmountInputs($('#contributeForm'));$('#contributeForm').onsubmit=e=>{e.preventDefault();const amount=amountValue($('#contribution'));if(!(amount>0)){amountError('Vui lòng nhập số tiền muốn góp lớn hơn 0.');return}g.saved+=amount;save();goalsView()}});list.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Xóa mục tiêu này?')){data.goals=data.goals.filter(g=>g.id!==b.dataset.delete);save();goalsView()}})}
function settingsView(){openModal('Tùy chỉnh không gian của bạn',`<div class="setting-row"><strong>🎨 Bảng màu</strong><p>Chọn sắc màu hợp tâm trạng của bạn.</p><div class="theme-grid">${Object.entries(themes).map(([k,t])=>`<button class="theme-choice ${data.settings.theme===k?'selected':''}" data-theme="${k}"><div class="swatches"><i style="background:${t.bg}"></i><i style="background:${t.primary}"></i><i style="background:${t.soft}"></i></div>${t.name}</button>`).join('')}</div></div><div class="setting-row"><strong>🖼️ Ảnh nền trang trí</strong><p>Những lớp màu nhẹ nhàng, không làm rối nội dung.</p><div class="wallpaper-grid">${Object.entries(wallpapers).map(([k,w])=>`<button class="wallpaper ${data.settings.wallpaper===k?'selected':''}" data-wall="${k}" style="background:${w.css==='none'?'#eee':w.css}">${w.name}</button>`).join('')}</div></div><div class="setting-row"><strong>🌐 Ngôn ngữ</strong><div class="field"><select id="languageSelect"><option value="vi">Tiếng Việt</option><option value="en">English</option></select></div></div><div class="setting-row"><strong>💱 Đơn vị tiền tệ</strong><div class="field"><select id="currencySelect"><option value="VND">VND — Việt Nam đồng</option><option value="USD">USD — US Dollar</option><option value="EUR">EUR — Euro</option><option value="SGD">SGD — Singapore Dollar</option></select></div><p class="helper">Đổi đơn vị chỉ đổi cách hiển thị, không quy đổi tỷ giá.</p></div><div class="setting-row"><strong>🔔 Nhắc nhở tiết kiệm</strong><p>Cho phép thông báo nếu trình duyệt hỗ trợ. Có thể cần cấp quyền.</p><div class="field"><label for="reminderTime">Giờ nhắc mỗi ngày</label><input id="reminderTime" type="time" value="${esc(data.settings.reminderTime||'20:00')}"></div><button class="secondary-btn" id="reminderBtn">${data.settings.reminders?'Tắt nhắc nhở':'Bật nhắc nhở'}</button><div class="reminder-status" id="reminderStatus">Trên Android, nhắc nhở hoạt động qua thông báo hệ thống khi đã cấp quyền. Trên web, trình duyệt có thể giới hạn thông báo khi đóng.</div></div><div class="setting-row"><strong>🔒 Mật khẩu đăng nhập ứng dụng</strong><p>Khóa EasyBudget khi mở ứng dụng. Mật khẩu được lưu dưới dạng mã băm, không lưu mật khẩu gốc.</p><button class="secondary-btn" id="setLoginPassword">${data.settings.loginPasswordHash?'Đổi mật khẩu ứng dụng':'Đặt mật khẩu ứng dụng'}</button>${data.settings.loginPasswordHash?'<button class="danger-btn" id="removeLoginPassword" style="margin-top:8px">Tắt mật khẩu đăng nhập</button>':''}<p class="helper">Nếu quên mật khẩu, bạn cần xóa dữ liệu ứng dụng hoặc khôi phục theo quy trình quản lý dữ liệu của thiết bị. Hãy giữ backup mã hóa riêng.</p></div><div class="setting-row"><strong>🔐 Sao lưu dữ liệu mã hóa</strong><p>Xuất bản sao được mã hóa bằng mật khẩu hoặc khôi phục từ tệp backup.</p><button class="secondary-btn" id="exportBtn">Xuất backup mã hóa</button><label class="secondary-btn" style="display:block;text-align:center;cursor:pointer">Nhập backup mã hóa<input id="importFile" type="file" accept=".json,application/json" hidden></label><p class="helper">Không gửi dữ liệu lên máy chủ. Hãy giữ mật khẩu backup an toàn.</p></div><div class="setting-row"><strong>🧹 Dữ liệu trên thiết bị</strong><p>Xóa toàn bộ giao dịch, ngân sách và mục tiêu trên thiết bị này.</p><button class="danger-btn" id="clearData">Xóa dữ liệu cục bộ</button></div>`);$('#languageSelect').value=data.settings.language;$('#currencySelect').value=data.settings.currency;document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{data.settings.theme=b.dataset.theme;save();settingsView()});document.querySelectorAll('[data-wall]').forEach(b=>b.onclick=()=>{data.settings.wallpaper=b.dataset.wall;save();settingsView()});$('#languageSelect').onchange=e=>{data.settings.language=e.target.value;save();settingsView()};$('#currencySelect').onchange=e=>{data.settings.currency=e.target.value;save();settingsView()};$('#reminderTime').onchange=e=>{data.settings.reminderTime=e.target.value;save();settingsView()};$('#reminderBtn').onclick=async()=>{if(window.EasyBudgetNative&&window.EasyBudgetNative.scheduleDailyReminder){data.settings.reminders=!data.settings.reminders;save();settingsView();if(data.settings.reminders)alert('Đã lên lịch nhắc tiết kiệm hằng ngày. Hãy cho phép thông báo EasyBudget trong cài đặt Android nếu được hỏi.');return}if(!('Notification'in window)){alert('Trình duyệt này chưa hỗ trợ thông báo. Hãy dùng bản Android để có nhắc nhở hệ thống khi ứng dụng đóng.');return}if(!data.settings.reminders){let p=await Notification.requestPermission();data.settings.reminders=p==='granted';if(data.settings.reminders){try{new Notification('EasyBudget 🌱',{body:'Mỗi khoản nhỏ đều giúp bạn tiến gần hơn đến mục tiêu.'})}catch(e){}}}else data.settings.reminders=false;save();settingsView()};$('#exportBtn').onclick=exportEncrypted;
$('#importFile').onchange=e=>{const file=e.target.files&&e.target.files[0];if(file)importEncrypted(file);e.target.value=''};
const importLabel=document.querySelector('label:has(#importFile)');
if(importLabel&&window.EasyBudgetBackup){importLabel.onclick=(ev)=>{ev.preventDefault();window.EasyBudgetBackup.chooseBackup()};}$('#setLoginPassword').onclick=async()=>{
 const first=prompt(data.settings.loginPasswordHash?'Nhập mật khẩu mới (ít nhất 8 ký tự):':'Tạo mật khẩu đăng nhập (ít nhất 8 ký tự):');
 if(first===null)return;
 if(first.length<8){alert('Mật khẩu cần ít nhất 8 ký tự.');return}
 const second=prompt('Nhập lại mật khẩu để xác nhận:');
 if(second===null)return;
 if(first!==second){alert('Hai lần nhập mật khẩu chưa khớp.');return}
 try{const salt=crypto.getRandomValues(new Uint8Array(16));const hash=await hashLoginPassword(first,salt);data.settings.loginPasswordSalt=bytesToB64(salt);data.settings.loginPasswordHash=hash;save();settingsView();alert('Đã thiết lập mật khẩu đăng nhập. Ứng dụng sẽ khóa khi được mở lại.')}catch(e){alert('Không thể thiết lập mật khẩu trong môi trường này. Hãy dùng APK mới hoặc trình duyệt HTTPS.')}
};
const removeLogin=$('#removeLoginPassword');if(removeLogin)removeLogin.onclick=async()=>{
 const pass=prompt('Nhập mật khẩu hiện tại để tắt khóa ứng dụng:');if(pass===null)return;
 if(!await verifyLoginPassword(pass)){alert('Mật khẩu chưa đúng.');return}
 if(confirm('Tắt mật khẩu đăng nhập ứng dụng?')){data.settings.loginPasswordSalt='';data.settings.loginPasswordHash='';save();settingsView();alert('Đã tắt mật khẩu đăng nhập.')}
};
$('#clearData').onclick=()=>{if(confirm('Bạn chắc chắn muốn xóa TOÀN BỘ dữ liệu trên thiết bị này? Hãy xuất backup trước nếu cần.')){data=structuredClone(defaultData);localStorage.removeItem(storeKey);save();closeModal()}}}
async function deriveKey(password,salt){let material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function downloadBlob(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
window.onNativeBackupSaved = function(ok){alert(ok?'Đã lưu backup mã hóa vào vị trí bạn chọn.':'Không lưu được backup. Vui lòng thử lại hoặc chọn vị trí khác.')};
window.onNativeBackupChosen = function(content){
 if(!content){alert('Không đọc được tệp backup.');return}
 const password=prompt('Nhập mật khẩu của backup:');
 if(!password)return;
 decryptBackupText(content,password);
};
async function exportEncrypted(){
 const password=prompt('Tạo mật khẩu để mã hóa backup (ít nhất 8 ký tự):');
 if(!password)return;
 if(password.length<8){alert('Mật khẩu cần ít nhất 8 ký tự.');return}
 try{
  if(!window.crypto||!crypto.subtle)throw new Error('webcrypto-unavailable');
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await deriveKey(password,salt);
  const plain=new TextEncoder().encode(JSON.stringify({format:'easybudget-backup',version:1,exportedAt:new Date().toISOString(),data}));
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain);
  const obj={app:'EasyBudget',version:1,kdf:'PBKDF2-SHA-256',iterations:250000,cipher:'AES-256-GCM',salt:btoa(String.fromCharCode(...salt)),iv:btoa(String.fromCharCode(...iv)),payload:btoa(String.fromCharCode(...new Uint8Array(cipher)))};
  const json=JSON.stringify(obj,null,2),name=`easybudget-backup-${isoToday()}.json`;
  if(window.EasyBudgetBackup&&window.EasyBudgetBackup.saveBackup){window.EasyBudgetBackup.saveBackup(json,name);return}
  downloadBlob(new Blob([json],{type:'application/json'}),name);
  alert('Đã tạo tệp backup mã hóa. Hãy lưu tệp và giữ mật khẩu an toàn.');
 }catch(e){
  alert(e&&e.message==='webcrypto-unavailable'?'Trình duyệt này không hỗ trợ mã hóa an toàn. Hãy cập nhật trình duyệt hoặc dùng bản Android mới.':'Không thể mã hóa backup. Hãy thử lại trên HTTPS hoặc bản Android mới.');
 }
}
async function importEncrypted(file){
 if(!file)return;
 try{const content=await file.text();const password=prompt('Nhập mật khẩu của backup:');if(!password)return;await decryptBackupText(content,password)}
 catch(e){alert('Không thể đọc tệp backup. Hãy chọn tệp JSON EasyBudget hợp lệ.')}
}
async function decryptBackupText(content,password){
 try{
  if(!window.crypto||!crypto.subtle)throw new Error('webcrypto-unavailable');
  const obj=JSON.parse(content);
  if(obj.app!=='EasyBudget'||obj.cipher!=='AES-256-GCM'||obj.kdf!=='PBKDF2-SHA-256'||!obj.salt||!obj.iv||!obj.payload)throw new Error('format');
  const from=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
  const key=await deriveKey(password,from(obj.salt));
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:from(obj.iv)},key,from(obj.payload));
  const parsed=JSON.parse(new TextDecoder().decode(plain));
  if(parsed.format!=='easybudget-backup'||!parsed.data||!Array.isArray(parsed.data.transactions)||!Array.isArray(parsed.data.goals)||typeof parsed.data.budgets!=='object')throw new Error('payload');
  if(!confirm('Nhập backup sẽ thay thế dữ liệu hiện tại trên thiết bị. Bạn muốn tiếp tục?'))return;
  data={...structuredClone(defaultData),...parsed.data,settings:{...structuredClone(defaultData.settings),...(parsed.data.settings||{})}};
  save();closeModal();alert('Đã khôi phục dữ liệu thành công.');
 }catch(e){
  alert(e&&e.message==='webcrypto-unavailable'?'Không khả dụng chức năng mã hóa an toàn trên môi trường này. Hãy dùng bản Android mới hoặc trình duyệt HTTPS.':'Không thể mở backup. Hãy kiểm tra tệp và mật khẩu. Dữ liệu hiện tại vẫn được giữ nguyên.');
 }
}

function showAllTransactions(){let list=selectedTx().slice().sort((a,b)=>(b.date+b.created).localeCompare(a.date+a.created));openModal('Tất cả giao dịch',`<div class="segmented"><button data-filter="all" class="selected">Tất cả</button><button data-filter="expense">Chi tiêu</button><button data-filter="income">Thu nhập</button></div><div id="allTxList"></div>`);function draw(){let f=txFilter==='all'?list:list.filter(t=>t.type===txFilter);$('#allTxList').innerHTML=f.length?f.map(t=>{let c=categories[t.category]||categories.other;return `<div class="transaction"><div class="tx-icon">${c[0]}</div><div class="tx-main"><strong>${esc(t.note)}</strong><small>${esc(t.date)} · ${c[1]}</small></div><div class="tx-amount ${t.type}">${t.type==='income'?'+':'−'}${money(t.amount)}<br><button data-del="${t.id}" style="border:0;background:none;color:#b34b40;font-size:11px">Xóa</button></div></div>`}).join(''):'<div class="empty">Không có giao dịch phù hợp.</div>';$('#allTxList').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Xóa giao dịch này?')){data.transactions=data.transactions.filter(t=>t.id!==b.dataset.del);save();showAllTransactions()}})}document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{txFilter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('selected',x===b));draw();applyLanguage()});draw();applyLanguage()}

const chartColors=['#4eaa79','#f07883','#f4b64c','#48a7d9','#9a78d8','#e58b5e','#42b7b1','#7f91a8','#c779a8'];
function renderMiniAnalytics(list,expense){$('#analyticsTotal').textContent=money(expense);$('#analyticsPeriod').textContent='Theo tháng';let cats={};list.filter(t=>t.type==='expense').forEach(t=>cats[t.category]=(cats[t.category]||0)+t.amount);let top=Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,3);let total=Object.values(cats).reduce((a,b)=>a+b,0);if(!total){$('#miniCategoryChart').innerHTML='<div class="empty">🌱 Thêm giao dịch chi tiêu để xem danh mục nổi bật.</div>';return}let cursor=0,stops=top.map((x,i)=>{let p=x[1]/total*100,s=`${chartColors[i]} ${cursor}% ${cursor+p}%`;cursor+=p;return s});if(cursor<100)stops.push(`#dfe8df ${cursor}% 100%`);$('#miniCategoryChart').innerHTML=`<div class="donut-mini" style="background:conic-gradient(${stops.join(',')})"></div><div class="mini-legend">${top.map(([k,v],i)=>{let c=categories[k]||categories.other;return `<div class="mini-legend-row"><i style="background:${chartColors[i]}"></i><span>${c[0]} ${c[1]}</span><b>${Math.round(v/total*100)}%</b></div>`}).join('')}</div>`}
function analyticsView(mode='month'){let active=mode;const draw=()=>{let now=new Date(),start,end,label;if(active==='week'){let d=new Date(now);let wd=(d.getDay()+6)%7;start=new Date(d);start.setDate(d.getDate()-wd);start.setHours(0,0,0,0);end=new Date(start);end.setDate(start.getDate()+7);label='Tuần này'}else{start=new Date(now.getFullYear(),now.getMonth(),1);end=new Date(now.getFullYear(),now.getMonth()+1,1);label='Tháng này'}let range=data.transactions.filter(t=>{let d=new Date((t.date||isoToday())+'T12:00:00');return d>=start&&d<end});let inc=range.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0),exp=range.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0),net=inc-exp;let dayBuckets=[];if(active==='week'){for(let i=0;i<7;i++){let d=new Date(start);d.setDate(start.getDate()+i);let ds=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;dayBuckets.push({label:['T2','T3','T4','T5','T6','T7','CN'][i],income:range.filter(t=>t.date===ds&&t.type==='income').reduce((s,t)=>s+t.amount,0),expense:range.filter(t=>t.date===ds&&t.type==='expense').reduce((s,t)=>s+t.amount,0)})}}else{for(let i=0;i<4;i++){let a=new Date(start);a.setDate(1+i*7);let b=new Date(start);b.setDate(1+(i+1)*7);dayBuckets.push({label:'Tuần '+(i+1),income:range.filter(t=>{let d=new Date(t.date+'T12:00:00');return d>=a&&d<b&&t.type==='income'}).reduce((s,t)=>s+t.amount,0),expense:range.filter(t=>{let d=new Date(t.date+'T12:00:00');return d>=a&&d<b&&t.type==='expense'}).reduce((s,t)=>s+t.amount,0)})}}let max=Math.max(1,...dayBuckets.flatMap(x=>[x.income,x.expense]));let cats={};range.filter(t=>t.type==='expense').forEach(t=>cats[t.category]=(cats[t.category]||0)+t.amount);let sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]);let catTotal=sorted.reduce((s,x)=>s+x[1],0),cursor=0;let slices=sorted.map(([k,v],i)=>{let p=v/(catTotal||1)*100,s=`${chartColors[i%chartColors.length]} ${cursor}% ${cursor+p}%`;cursor+=p;return s});openModal('Thống kê thu chi',`<div class="stat-switch"><button data-period="week" class="${active==='week'?'selected':''}">Theo tuần</button><button data-period="month" class="${active==='month'?'selected':''}">Theo tháng</button></div><p class="helper">${label} · Dựa trên các giao dịch bạn đã nhập</p><div class="stat-cards"><div class="stat-card"><span>💚 Tổng thu</span><strong>${money(inc)}</strong></div><div class="stat-card"><span>🌸 Tổng chi</span><strong>${money(exp)}</strong></div><div class="stat-card"><span>✨ Chênh lệch</span><strong>${money(net)}</strong></div><div class="stat-card"><span>🧾 Giao dịch</span><strong>${range.length}</strong></div></div><div class="chart-box"><div class="chart-title">Thu nhập và chi tiêu ${active==='week'?'từng ngày':'theo tuần'}</div><div class="bar-chart">${dayBuckets.map(d=>`<div class="bar-group"><div class="bars"><div class="bar" title="Thu ${money(d.income)}" style="height:${Math.max(d.income?3:0,d.income/max*100)}%"></div><div class="bar expense-bar" title="Chi ${money(d.expense)}" style="height:${Math.max(d.expense?3:0,d.expense/max*100)}%"></div></div><span class="bar-label">${d.label}</span></div>`).join('')}</div><div class="chart-legend"><span><i style="background:var(--primary)"></i>Thu nhập</span><span><i style="background:#ee8d8d"></i>Chi tiêu</span></div></div><div class="chart-box"><div class="chart-title">Chi tiêu theo danh mục</div>${catTotal?`<div class="mini-chart" style="margin-bottom:16px"><div class="donut-mini" style="width:120px;height:120px;background:conic-gradient(${slices.join(',')})"></div><div><strong style="font-size:19px">${money(catTotal)}</strong><div class="helper">Tổng chi theo danh mục</div></div></div><div class="category-list">${sorted.map(([k,v],i)=>{let c=categories[k]||categories.other;return `<div class="category-stat"><div class="cat-icon">${c[0]}</div><div><strong>${c[1]}</strong><div class="progress"><span style="width:${v/catTotal*100}%;background:${chartColors[i%chartColors.length]}"></span></div></div><div class="cat-amount">${money(v)}<small>${Math.round(v/catTotal*100)}%</small></div></div>`}).join('')}</div>`:'<div class="empty">Chưa có chi tiêu trong khoảng thời gian này.</div>'}</div>`);document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>analyticsView(b.dataset.period))};draw()}


function dateISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function monthTransactions(month){return data.transactions.filter(t=>(t.date||'').slice(0,7)===month)}
function calendarView(month=monthNow(),selected=dateISO(new Date())){
 const [yy,mm]=month.split('-').map(Number),first=new Date(yy,mm-1,1),start=new Date(yy,mm-1,1- first.getDay()),days=[];
 for(let i=0;i<42;i++){let d=new Date(start);d.setDate(start.getDate()+i);days.push(d)}
 const monthTx=monthTransactions(month);
 const total=(arr,type)=>arr.filter(t=>!type||t.type===type).reduce((s,t)=>s+Number(t.amount||0),0);
 const dayMap={};monthTx.forEach(t=>{(dayMap[t.date] ||= []).push(t)});
 const selectedTxs=(dayMap[selected]||[]).slice().sort((a,b)=>(b.created||0)-(a.created||0));
 const income=total(monthTx,'income'),expense=total(monthTx,'expense');
 const dateObj=new Date(selected+'T12:00:00'),dayIncome=total(selectedTxs,'income'),dayExpense=total(selectedTxs,'expense');
 const monthNames=['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
 const weekdays=['CN','T2','T3','T4','T5','T6','T7'];
 const monthLabel=`${monthNames[mm-1]} ${yy}`;
 const grid=weekdays.map(w=>`<div class="calendar-weekday">${w}</div>`).join('')+days.map(d=>{
   const ds=dateISO(d),items=dayMap[ds]||[],inc=total(items,'income'),exp=total(items,'expense'),net=inc-exp;
   let netLabel=items.length?(Math.abs(net)>=1000000?(net/1000000).toFixed(1)+'tr':Math.abs(net)>=1000?(net/1000).toFixed(0)+'k':String(Math.round(net))):'';
   return `<button class="calendar-day ${d.getMonth()!==mm-1?'outside':''} ${ds===selected?'selected':''} ${ds===isoToday()?'today':''}" data-calendar-date="${ds}"><span class="day-number">${d.getDate()}</span><span class="day-dots">${inc?'<i class="income-dot"></i>':''}${exp?'<i class="expense-dot"></i>':''}</span><span class="day-net ${net>0?'positive':net<0?'negative':''}">${netLabel}</span></button>`;
 }).join('');
 const detail=selectedTxs.length?selectedTxs.map(t=>{const c=categories[t.category]||categories.other;return `<div class="day-tx-row"><div class="tx-icon">${c[0]}</div><div class="tx-main"><strong>${esc(t.note||c[1])}</strong><small>${esc(t.date)} · ${c[1]}</small></div><div class="tx-amount ${t.type}">${t.type==='income'?'+':'−'}${money(t.amount)}</div></div>`}).join(''):'<div class="empty">🌱 Chưa có giao dịch trong ngày này.</div>';
 openModal('Lịch dòng tiền',`<div class="calendar-toolbar"><button id="calendarPrev" aria-label="Tháng trước">‹</button><div class="calendar-month-label">${monthLabel}</div><button id="calendarNext" aria-label="Tháng sau">›</button></div><div class="cashflow-summary"><div class="cashflow-chip"><span>💚 Tổng thu</span><strong>${money(income)}</strong></div><div class="cashflow-chip"><span>🌸 Tổng chi</span><strong>${money(expense)}</strong></div><div class="cashflow-chip"><span>✨ Chênh lệch</span><strong>${money(income-expense)}</strong></div></div><div class="calendar-grid">${grid}</div><div class="calendar-legend"><span><i style="background:#42a866"></i>Có thu nhập</span><span><i style="background:#e45a56"></i>Có chi tiêu</span></div><section class="selected-day-panel"><div class="selected-day-head"><h3>${weekdays[dateObj.getDay()]}, ${String(dateObj.getDate()).padStart(2,'0')}/${String(dateObj.getMonth()+1).padStart(2,'0')}/${dateObj.getFullYear()}</h3><strong style="color:${dayIncome-dayExpense<0?'#d95353':'var(--primary)'}">${money(dayIncome-dayExpense)}</strong></div><div class="cashflow-summary"><div class="cashflow-chip"><span>Thu nhập</span><strong>${money(dayIncome)}</strong></div><div class="cashflow-chip"><span>Chi tiêu</span><strong>${money(dayExpense)}</strong></div><div class="cashflow-chip"><span>Số khoản</span><strong>${selectedTxs.length}</strong></div></div>${detail}</section><p class="helper">Lịch hiển thị dòng tiền từ các giao dịch đã nhập; chưa tự suy đoán hóa đơn định kỳ trong tương lai.</p>`);
 $('#modalBackdrop .modal').classList.add('calendar-modal');
 $('#calendarPrev').onclick=()=>{let d=new Date(yy,mm-2,1);calendarView(dateISO(d).slice(0,7),dateISO(new Date(d.getFullYear(),d.getMonth(),1)))};
 $('#calendarNext').onclick=()=>{let d=new Date(yy,mm,1);calendarView(dateISO(d).slice(0,7),dateISO(new Date(d.getFullYear(),d.getMonth(),1)))};
 document.querySelectorAll('[data-calendar-date]').forEach(b=>b.onclick=()=>calendarView(month,b.dataset.calendarDate));
}
function bytesToB64(bytes){return btoa(String.fromCharCode(...bytes))}
async function hashLoginPassword(password,saltBytes){const keyMaterial=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:saltBytes,iterations:180000,hash:'SHA-256'},keyMaterial,256);return bytesToB64(new Uint8Array(bits))}
async function verifyLoginPassword(password){try{const salt=Uint8Array.from(atob(data.settings.loginPasswordSalt||''),c=>c.charCodeAt(0));const got=await hashLoginPassword(password,salt);return got===data.settings.loginPasswordHash}catch(e){return false}}
let appUnlocked=false;
function initAppLock(){
 const lock=$('#appLock'),shell=$('#appShell');
 if(!data.settings.loginPasswordHash){lock.hidden=true;shell.style.visibility='visible';appUnlocked=true;return}
 appUnlocked=false;lock.hidden=false;shell.style.visibility='hidden';
 $('#unlockForm').onsubmit=async e=>{e.preventDefault();const pass=$('#unlockPassword').value;const ok=await verifyLoginPassword(pass);if(ok){appUnlocked=true;lock.hidden=true;shell.style.visibility='visible';$('#unlockPassword').value='';$('#unlockError').textContent='';}else{$('#unlockError').textContent='Mật khẩu chưa đúng. Vui lòng thử lại.';$('#unlockPassword').value='';}};
}


function activateTab(tab,remember=true){
 if(!tab)return;
 if(remember&&tab!==currentTab)navigationStack.push(currentTab);
 currentTab=tab;
 document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));
 if(tab==='calendar')calendarView();
 else if(tab==='goals')goalsView();
 else if(tab==='transactions')showAllTransactions();
 else window.scrollTo({top:0,behavior:'smooth'});
}
function appBack(fromSwipe=false){
 if(!$('#modalBackdrop').hidden){closeModal();return true}
 if(!$('#appLock').hidden)return true;
 if(navigationStack.length){activateTab(navigationStack.pop(),false);return true}
 if(currentTab!=='home'){activateTab('home',false);return true}
 // A swipe on the home screen should never close the app.
 if(fromSwipe)return true;
 if(window.EasyBudgetNative&&window.EasyBudgetNative.exitApp){window.EasyBudgetNative.exitApp();return true}
 return false;
}
window.handleAppBackFromNative=()=>{appBack(false)};
let swipeStart=null;
document.addEventListener('touchstart',e=>{if(e.touches&&e.touches.length===1){const t=e.touches[0];swipeStart={x:t.clientX,y:t.clientY,time:Date.now(),target:e.target}}},{passive:true});
document.addEventListener('touchend',e=>{
 if(!swipeStart||!e.changedTouches||!e.changedTouches.length)return;
 const s=swipeStart,t=e.changedTouches[0];swipeStart=null;
 const dx=t.clientX-s.x,dy=t.clientY-s.y;
 if(dx>85&&Math.abs(dx)>Math.abs(dy)*1.35&&Date.now()-s.time<900){
   if(s.target&&s.target.closest&&s.target.closest('input,textarea,select,[contenteditable="true"]'))return;
   e.preventDefault();appBack(true);
 }
},{passive:false});

$('#analyticsBtn').onclick=()=>analyticsView('month');$('#addTransactionBtn').onclick=transactionForm;$('#setBudgetBtn').onclick=budgetForm;$('#viewBudgetPlanBtn').onclick=()=>budgetAllocationView($('#monthPicker').value||monthNow());$('#addGoalBtn').onclick=goalForm;$('#settingsBtn').onclick=settingsView;$('#closeModal').onclick=closeModal;$('#modalBackdrop').onclick=e=>{if(e.target===$('#modalBackdrop'))closeModal()};$('#monthPicker').value=monthNow();$('#monthPicker').onchange=render;$('#toggleBalance').onclick=()=>{data.settings.hideBalance=!data.settings.hideBalance;save()};$('#allTransactionsBtn').onclick=showAllTransactions;document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>activateTab(b.dataset.tab,true));
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
initAppLock();
