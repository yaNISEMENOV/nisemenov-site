// Форма заявки — общая для главной и галереи.
// Адрес посредника в Cloudflare (Worker). Вписать один раз после настройки, например:
// const LEAD_URL='https://nisemenov-zayavki.ИМЯ.workers.dev';
const LEAD_URL='';

// form — <form> с полями event, date, contact, website (ловушка), .err и кнопкой;
// rows — куда допечатать строки после отправки; onDone — что сделать после успеха.
function initLeadForm(form,rows,onDone){
  const err=form.querySelector('.err'),btn=form.querySelector('button'),f=form.elements;
  const addRow=(a,b,cls='')=>{const r=document.createElement('div');r.className='row newrow '+cls;r.innerHTML='<span></span><span></span>';r.children[0].textContent=a;r.children[1].textContent=b;rows.appendChild(r)};
  form.addEventListener('submit',async e=>{
    e.preventDefault();err.textContent='';
    const data={event:f.event.value.trim(),date:f.date.value.trim(),contact:f.contact.value.trim(),website:f.website.value};
    if(!data.event){err.textContent='Напишите, что за праздник.';f.event.focus();return}
    if(data.contact.length<3){err.textContent='Оставьте ник, телефон или ссылку — иначе я не смогу ответить.';f.contact.focus();return}
    if(!LEAD_URL){err.textContent='Отправка заявок ещё не подключена. Пока напишите мне в Телеграм.';return}
    btn.disabled=true;btn.textContent='Отправляю…';
    try{
      const r=await fetch(LEAD_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      if(!r.ok)throw new Error(r.status);
      rows.innerHTML='';addRow('Ваш праздник',data.event);if(data.date)addRow('Когда',data.date);addRow('Связь',data.contact);addRow('Статус','заявка отправлена ✓','st');
      form.reset();if(onDone)onDone(data);
    }catch(_){err.textContent='Не получилось отправить. Проверьте интернет или напишите мне в Телеграм.'}
    finally{btn.disabled=false;btn.textContent='Отправить заявку'}
  });
}
