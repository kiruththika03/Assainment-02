(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const BOOKING_KEY = 'citra-studio-bookings';
  let memoryBookings = [];
  const prices = { 'Studio visit': 0, 'Pottery for two': 90, 'Styling session': 35 };
  const form = $('.booking-form');
  const dateInput = form.elements.date;
  const timeInput = form.elements.time;
  const experienceInput = form.elements.experience;
  const guestsInput = form.elements.guests;
  const localDate = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const loadBookings = () => { try { const data=JSON.parse(localStorage.getItem(BOOKING_KEY)||'[]'); memoryBookings=Array.isArray(data)?data:[]; return memoryBookings; } catch { return memoryBookings; } };
  const saveBookings = (items) => { memoryBookings=items; try { localStorage.setItem(BOOKING_KEY,JSON.stringify(items)); } catch { /* Keep bookings visible for this visit. */ } };

  const menu = $('.menu-toggle');
  const nav = $('.nav');
  menu.addEventListener('click', () => {
    const open=menu.getAttribute('aria-expanded')!=='true'; menu.setAttribute('aria-expanded',String(open)); menu.setAttribute('aria-label',open?'Close menu':'Open menu'); nav.classList.toggle('is-open',open);
  });
  $$('.nav a').forEach((link)=>link.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open');}));

  const toast = (message, kind='error') => {
    const host=$('.studio-toasts'); const note=document.createElement('p'); note.className=`studio-toast ${kind}`; note.textContent=message; host.append(note);
    window.setTimeout(()=>{note.classList.add('leave');window.setTimeout(()=>note.remove(),300);},4500);
  };
  const today = new Date(); today.setHours(0,0,0,0); dateInput.min=localDate(today);
  const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const hoursTable=$$('.hours-list [data-day]');
  hoursTable.forEach((row)=>{if(Number(row.dataset.day)===new Date().getDay()){row.classList.add('today');const label=document.createElement('b');label.className='today-label';label.textContent='Today';row.firstElementChild.append(' ',label);}});
  const nextOpening = () => {
    const now=new Date(); const openingDays=[0,4,5,6];
    for(let offset=0;offset<=7;offset++){
      const candidate=new Date(now); candidate.setDate(now.getDate()+offset); candidate.setHours(10,0,0,0);
      if(!openingDays.includes(candidate.getDay())) continue;
      if(offset===0&&now.getHours()>=18) continue;
      if(offset===0&&now.getHours()>=10&&now.getHours()<18) return {open:true,when:''};
      return {open:false,when:`Opens ${offset===0?'today':dayNames[candidate.getDay()]} at 10am`};
    }
    return {open:false,when:'Opens Thursday at 10am'};
  };
  const status=nextOpening(); const statusNode=$('.open-status');
  statusNode.classList.toggle('is-open',status.open); statusNode.querySelector('b').textContent=status.open?'Open now':`Closed · ${status.when}`;

  const updateTotal = () => {
    const price=prices[experienceInput.value]||0; const total=experienceInput.value==='Pottery for two'?price:price*Math.max(1,Number(guestsInput.value)||1);
    $('.booking-total strong').textContent=`$${total}`;
  };
  const selectExperience = (name) => {
    experienceInput.value=name;
    $$('.experience-card').forEach((card)=>card.classList.toggle('selected',card.dataset.experience===name));
    if(name==='Pottery for two'){guestsInput.value='2';guestsInput.readOnly=true;} else {guestsInput.readOnly=false;guestsInput.value='1';}
    updateTotal();
    updateTimes();
    if(name) $('#booking').scrollIntoView({behavior:'smooth',block:'start'});
  };
  $$('.experience-card').forEach((card)=>card.addEventListener('click',()=>selectExperience(card.dataset.experience)));
  experienceInput.addEventListener('change',()=>{
    $$('.experience-card').forEach((card)=>card.classList.toggle('selected',card.dataset.experience===experienceInput.value));
    if(experienceInput.value==='Pottery for two'){guestsInput.value='2';guestsInput.readOnly=true;}else guestsInput.readOnly=false;
    updateTotal();
  });
  guestsInput.addEventListener('input',updateTotal);
  updateTotal();

  const updateTimes=()=>{
    const chosen=dateInput.value; timeInput.replaceChildren();
    if(!chosen){timeInput.disabled=true;timeInput.add(new Option('Choose a date first…',''));return;}
    const date=new Date(`${chosen}T00:00:00`); const day=date.getDay();
    if(![0,4,5,6].includes(day)){timeInput.disabled=true;timeInput.add(new Option('Studio is closed that day',''));return;}
    timeInput.disabled=false;timeInput.add(new Option('Choose a time…',''));
    const todayString=localDate(new Date()); const now=new Date(); const duration=experienceInput.value==='Pottery for two'?2:1;
    for(let hour=10;hour+duration<=18;hour++){
      const value=`${String(hour).padStart(2,'0')}:00`; const label=`${hour%12||12}:00 ${hour<12?'am':'pm'}`; const option=new Option(label,value);
      if(chosen===todayString&&hour<=now.getHours()) option.disabled=true;
      timeInput.add(option);
    }
    timeInput.value='';
  };
  dateInput.addEventListener('change',updateTimes); experienceInput.addEventListener('change',updateTimes); updateTimes();
  $('textarea[name="notes"]').addEventListener('input',(event)=>$('.character-count').textContent=`${event.target.value.length} / 300`);

  const showBookings=()=>{
    const list=$('.booking-list'); list.replaceChildren();
    const bookings=loadBookings().sort((a,b)=>`${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    $('.booking-count').textContent=String(bookings.length);
    if(!bookings.length){const empty=document.createElement('p');empty.className='no-bookings';empty.textContent='Your next studio afternoon will appear here.';list.append(empty);return;}
    bookings.forEach((booking)=>{
      const card=document.createElement('article');card.className='booking-card';
      const name=document.createElement('strong');name.textContent=booking.experience;
      const amount=document.createElement('b');amount.textContent=`$${booking.total}`;
      const date=document.createElement('p');date.textContent=`${new Date(`${booking.date}T00:00:00`).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'})} · ${booking.timeLabel}`;
      const guests=document.createElement('small');guests.textContent=`${booking.guests} guest${booking.guests===1?'':'s'} · ${booking.name}`;
      const cancel=document.createElement('button');cancel.type='button';cancel.className='cancel-booking';cancel.textContent='Cancel booking';cancel.addEventListener('click',()=>{saveBookings(loadBookings().filter((entry)=>entry.id!==booking.id));showBookings();toast('Your booking has been cancelled.','success');});
      card.append(name,amount,date,guests,cancel);list.append(card);
    });
  };
  showBookings();

  const clearErrors=()=>$$('.booking-form label').forEach((label)=>{label.classList.remove('has-error');const error=$('.field-error',label);if(error)error.textContent='';});
  const fieldError=(field,message)=>{const label=field.closest('label');label?.classList.add('has-error');const output=label&&$('.field-error',label);if(output)output.textContent=message;toast(message);};
  form.addEventListener('submit',(event)=>{
    event.preventDefault();clearErrors();let firstInvalid=null;
    const fields={name:form.elements.name,email:form.elements.email,phone:form.elements.phone,experience:experienceInput,guests:guestsInput,date:dateInput,time:timeInput};
    const fail=(field,message)=>{fieldError(field,message);if(!firstInvalid)firstInvalid=field;};
    const name=fields.name.value.trim();
    const email=fields.email.value.trim();
    if(!/^[\p{L}][\p{L}\s.'-]{1,}$/u.test(name))fail(fields.name,'Please enter a full name using letters.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail(fields.email,'Enter a valid email address.');
    const phone=fields.phone.value.replace(/\D/g,'');
    if(fields.phone.value.trim()&&(phone.length<9||phone.length>15))fail(fields.phone,'Phone must contain 9–15 digits.');
    if(!prices.hasOwnProperty(fields.experience.value))fail(fields.experience,'Choose an experience.');
    const guests=Number(fields.guests.value);
    if(!Number.isInteger(guests)||guests<1||guests>6)fail(fields.guests,'Choose 1–6 guests.');
    if(fields.experience.value==='Pottery for two'&&guests!==2)fail(fields.guests,'Pottery for two requires exactly 2 guests.');
    const selectedDate=fields.date.value; const selectedDay=selectedDate?new Date(`${selectedDate}T00:00:00`).getDay():-1;
    if(!selectedDate)fail(fields.date,'Choose a date.');
    else if(selectedDate<localDate(today))fail(fields.date,'Past dates are not available.');
    else if(![0,4,5,6].includes(selectedDay))fail(fields.date,'We’re open Thursday to Sunday.');
    else if(loadBookings().some((booking)=>booking.date===selectedDate))fail(fields.date,'Only one booking is available per day.');
    if(!fields.time.value)fail(fields.time,'Choose an available time.');
    if(firstInvalid){firstInvalid.focus();return;}
    const hour=Number(fields.time.value.slice(0,2));const timeLabel=`${hour%12||12}:00 ${hour<12?'am':'pm'}`;
    const total=fields.experience.value==='Pottery for two'?90:(prices[fields.experience.value]||0)*guests;
    const booking={id:`${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name,email:fields.email.value.trim(),phone:fields.phone.value.trim(),experience:fields.experience.value,guests,date:selectedDate,time:fields.time.value,timeLabel,total,notes:form.elements.notes.value.trim()};
    const saved=loadBookings();saved.push(booking);saveBookings(saved);showBookings();
    $('.booking-message').textContent=`Request received for ${timeLabel}. Your booking is saved on this device.`;toast(`See you on ${new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}, ${name}!`,'success');
    const keepExperience=fields.experience.value;form.reset();experienceInput.value=keepExperience;if(keepExperience==='Pottery for two'){guestsInput.value='2';guestsInput.readOnly=true;}updateTotal();updateTimes();$('.character-count').textContent='0 / 300';
  });

  const faqItems=$$('.faq-item');
  const setFaq=(item,open)=>{const button=$('h3 button',item);button.setAttribute('aria-expanded',String(open));$('.faq-answer',item).hidden=!open;$('span',button).textContent=open?'×':'+';};
  faqItems.forEach((item)=>$('h3 button',item).addEventListener('click',()=>{const open=$('h3 button',item).getAttribute('aria-expanded')!=='true';faqItems.forEach((other)=>setFaq(other,other===item&&open));const allOpen=faqItems.every((entry)=>$('h3 button',entry).getAttribute('aria-expanded')==='true');$('.faq-toggle-all').textContent=allOpen?'Close all':'Open all';$('.faq-toggle-all').setAttribute('aria-expanded',String(allOpen));}));
  $('.faq-toggle-all').addEventListener('click',()=>{const open=$('.faq-toggle-all').getAttribute('aria-expanded')!=='true';faqItems.forEach((item)=>setFaq(item,open));$('.faq-toggle-all').setAttribute('aria-expanded',String(open));$('.faq-toggle-all').textContent=open?'Close all':'Open all';});
  $('.current-year').textContent=String(new Date().getFullYear());
})();
