import { adultClinics } from './adult-clinics.js';
// Public institutions only. No timing data or technical connection to appointment systems.
export const clinics = [
  {
    "id": "dp30-4",
    "name": "Детская поликлиника № 30 · отделение № 4",
    "area": "Приморский",
    "address": "Серебристый бульвар, 14, корп. 2",
    "sourceUrl": "https://www.gov.spb.ru/gov/terr/reg_primorsk/otdely-i-sluzhby-administracii/zdorov/",
    "station": "",
    "kind": "Государственная · ОМС"
  },
  {
    "id": "dp30-2",
    "name": "Детская поликлиника № 30 · отделение № 2",
    "area": "Приморский",
    "address": "Вербная ул., 16",
    "sourceUrl": "https://www.gov.spb.ru/gov/terr/reg_primorsk/otdely-i-sluzhby-administracii/zdorov/",
    "station": "",
    "kind": "Государственная · ОМС"
  },
  {
    "id": "gp3-5",
    "name": "Поликлиника № 3 · детское отделение № 5",
    "area": "Василеостровский",
    "address": "7-я линия В. О., 64",
    "sourceUrl": "https://www.gov.spb.ru/gov/terr/reg_vasileostr/zdravoohranenie/",
    "station": "",
    "kind": "Государственная · ОМС"
  },
  {
    "id": "gp24-18",
    "name": "Поликлиника № 24 · детское отделение № 18",
    "area": "Адмиралтейский",
    "address": "наб. Обводного канала, 123, лит. А",
    "sourceUrl": "https://gp24.spb.ru/?page_id=131",
    "station": "",
    "kind": "Государственная · ОМС"
  },
  {
    "id": "dp19",
    "name": "Детская городская поликлиника № 19",
    "area": "Петроградский",
    "address": "ул. Куйбышева, 25",
    "sourceUrl": "https://spbmiac.ru/naseleniyu/perechen-mo/",
    "station": "",
    "kind": "Государственная · ОМС"
  },
  {
    "id": "dp73",
    "name": "Детская городская поликлиника № 73",
    "area": "Невский",
    "address": "Караваевская ул., 30",
    "sourceUrl": "https://dgp73.spb.ru/",
    "station": "",
    "kind": "Государственная · ОМС"
  },
  {
    "id": "dp35",
    "name": "Детская городская поликлиника № 35",
    "area": "Московский",
    "address": "Ленинский пр., 168, корп. 2",
    "sourceUrl": "https://poliklinika35.ru/",
    "station": "",
    "kind": "Государственная · ОМС"
  }
];

export const audiences={
  child:{clinics,title:'Детские поликлиники',label:'Дети'},
  adult:{clinics:adultClinics,title:'Поликлиники для взрослых',label:'Взрослые'}
};
export const official={
  portal:'https://gorzdrav.spb.ru/service-free-schedule',
  max:'https://max.ru/spb_122_bot',
  phone:'tel:122'
};
export const localRules={
  dp73:'https://dgp73.spb.ru/zapis-na-priem/',
  dp35:'https://poliklinika35.ru/запись-к-врачу/',
  'gp24-18':'https://gp24.spb.ru/?page_id=732',
  'adult-gp24':'https://gp24.spb.ru/?page_id=732',
  'adult-gp117':'https://www.poliklinika117.ru/index.php/perechen-vidov-meditsinskoj-pomoshchi/pravila-zapisi-na-pervichnyj-priem'
};
export function normalize(text){
  return String(text).toLowerCase().replaceAll('ё','е')
    .replace(/[^а-яa-z0-9]+/gu,' ').trim().replace(/ +/g,' ');
}
export function matches(c,query,area=''){
  if(area&&area!==c.area)return false;
  const full=normalize([c.name,c.address,c.area,'район'].join(' '));
  const terms=full.split(' ');
  return normalize(query).split(' ').every(t=>{
    if(!t)return true;
    if(/^\d+$/.test(t))return terms.includes(t);
    if(t==='улица')t='ул';
    if(t==='проспект')t='пр';
    if(t==='корпус')t='корп';
    if(t==='набережная')t='наб';
    return terms.some(word=>word.startsWith(t));
  });
}
export function plural(n){
  return n%10===1 && n%100!==11?'адрес':n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14)?'адреса':'адресов';
}

export const specialtyChoices={
  child:['Педиатр','Детский хирург','Невролог','Офтальмолог','Отоларинголог','Кардиолог','Эндокринолог','Стоматолог','Ортопед'],
  adult:['Терапевт','Хирург','Невролог','Офтальмолог','Отоларинголог','Кардиолог','Эндокринолог','Стоматолог','Гинеколог','Уролог']
};
