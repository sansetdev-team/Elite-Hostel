"use strict";

// ---------- Translations (EN / RU / HY) ----------
const T = {
  en: {
    heroTitle: "Your home in the heart of Yerevan",
    heroText: "A modern, quiet hostel on Komitas Avenue — rated 9.7 by Booking.com guests.",
    heroBtn: "Book now",
    aboutTitle: "About us",
    aboutText: "Elite Hostel is a cosy, modern place to rest and recharge after exploring Yerevan. We offer beds in shared rooms — mixed, male-only and female-only — with comfortable bunk beds, a shared kitchen and a lounge to meet other travellers. Quiet, clean and safe: the perfect base for your trip to Armenia.",
    f1: "Free Wi-Fi", f2: "Shared kitchen and lounge", f3: "Air conditioning", f4: "Security lockers",
    f5: "Curtain, socket and light at every bed", f6: "Bed linen included", f7: "Washing machine", f8: "Luggage storage",
    rulesTitle: "Good to know", r1: "Check-in from 14:00", r2: "Check-out until 12:00", r3: "Non-smoking hostel",
    r4: "No pets", r5: "Children welcome from age 7", r6: "Curfew from 21:00 to 09:00",
    near: "Cascade — 3.9 km · Republic Square — 5 km · Zvartnots Airport — 13 km", mapBtn: "Open on the map",
    roomsTitle: "Rooms and prices",
    perNightBed: "per night / bed", perNightRoom: "per night / room", photoSoon: "Photo coming soon",
    bookTitle: "Book and pay online",
    room: "Room", checkin: "Check-in", checkout: "Check-out", guests: "Guests",
    stepIn: "Tap your check-in date", stepOut: "Now tap your check-out date", stepDone: "{in} → {out} · {n} nights",
    outBlocked: "You can't check out later: the next night is fully booked. Choose an earlier check-out date or another check-in.",
    svcTitle: "Transfers & tours", svcLead: "We will arrange a taxi from the airport or a day trip around Armenia. Leave a request — pay on the spot.",
    order: "Order", soon: "Coming soon", photosN: "{n} photos", perCar: "per car", perPerson: "per person", upTo: "up to {n} people",
    needTransfer: "I need a transfer from the airport", flightNo: "Flight number and arrival time (optional)",
    direction: "Direction", fromAirport: "Airport → hostel", toAirport: "Hostel → airport", svcDate: "Date", svcTime: "Time",
    flightShort: "Flight number (optional)", persons: "People", emailOpt: "Email (optional)", comment: "Comment (optional)",
    payOnSpot: "· pay on the spot", sendRequest: "Send request", sending: "Sending…",
    svcDone: "✓ Request sent! We will contact you on WhatsApp or by phone to confirm.",
    errSvcDate: "Please choose a date.", errSvcTime: "Please choose a time.",
    galleryTitle: "Photos", availTitle: "Free places", lgFree: "free", lgFew: "few left", lgFull: "fully booked",
    availHint: "Tap your check-in day, then your check-out day. The number shows free places.",
    cardFree: "✓ Free for your dates", cardFreeN: "✓ Free for your dates: {n}", cardNone: "✕ No places for your dates", optFull: "no places",
    errFullDates: "Some nights in these dates are fully booked for this room. Please choose other dates or another room.",
    errDayFull: "This day is fully booked for this room.",
    otherGuests: "Names of the other guests (one per line, optional)", name: "Full name", email: "Email", phone: "Phone / WhatsApp",
    agree: "I agree with the", policiesLink: "booking, payment and refund terms",
    payMethod: "Payment method", payCard: "Card online", payCardHint: "Visa, Mastercard, ArCa — on the bank's secure page",
    payCash: "Cash on arrival", payCashHint: "Pay at the reception when you check in",
    bookCash: "Book now", booking: "Booking…",
    cashNote: "No prepayment needed. Your place is reserved; please pay in cash at check-in.",
    total: "Total", pay: "Go to payment", paying: "Redirecting to the bank…",
    secureNote: "You will pay on the bank's secure page. We never see or store your card details.",
    contactsTitle: "Contacts", address: "Address", addressValue: "54 Komitas Avenue, Yerevan 0051, Armenia",
    phoneLabel: "Phone", policiesShort: "Terms, payment and refunds",
    nights: "nights",
    errDates: "Please choose valid dates (check-out after check-in, not in the past).",
    errGuests: "Too many guests for this room.",
    errName: "Please enter your full name.",
    errEmail: "Please enter a valid email, e.g. name@mail.com.",
    errPhone: "Please enter your phone number.",
    bookRoom: "Book this room",
    scoreTitle: "Guests come back.", scoreText: "Our Booking.com guest rating. Quiet, clean and safe — the perfect base for your trip to Armenia.", outOf: "out of 10",
    scrollHint: "Scroll down ↓", roomsHint: "Tap a room — the tag on the key shows it.", roomN: "Room", bedsN: "beds",
    confirmRule: "Important: we will email you a link to confirm your booking — just press the button in the email. If the booking is not confirmed at least 24 hours before check-in, it is cancelled automatically. For card payments a cancellation fee equal to the first night is charged.",
    errFields: "Please fill in all fields correctly.",
    errAgree: "Please accept the terms.",
    errServer: "Something went wrong. Please try again or contact us.",
    errFull: "Sorry, no free places for these dates. Please choose other dates or another room."
  },
  ru: {
    heroTitle: "Ваш дом в самом сердце Еревана",
    heroText: "Современный и тихий хостел на проспекте Комитаса — оценка гостей Booking.com 9,7.",
    heroBtn: "Забронировать",
    aboutTitle: "О нас",
    aboutText: "Elite Hostel — уютное современное место, где можно отдохнуть и набраться сил после прогулок по Еревану. У нас места в общих номерах — смешанных, мужских и женских — с удобными двухъярусными кроватями, общая кухня и лаунж, где легко познакомиться с другими путешественниками. Тихо, чисто и безопасно — идеальная база для поездки по Армении.",
    f1: "Бесплатный Wi-Fi", f2: "Общая кухня и лаунж", f3: "Кондиционер", f4: "Шкафчики с замком",
    f5: "Шторка, розетка и лампа у каждой кровати", f6: "Постельное бельё включено", f7: "Стиральная машина", f8: "Камера хранения багажа",
    rulesTitle: "Полезно знать", r1: "Заезд с 14:00", r2: "Выезд до 12:00", r3: "Курение запрещено",
    r4: "Без животных", r5: "Дети — с 7 лет", r6: "Комендантский час с 21:00 до 09:00",
    near: "Каскад — 3,9 км · Площадь Республики — 5 км · Аэропорт Звартноц — 13 км", mapBtn: "Открыть на карте",
    roomsTitle: "Номера и цены",
    perNightBed: "за ночь / место", perNightRoom: "за ночь / номер", photoSoon: "Фото скоро",
    bookTitle: "Бронирование и оплата онлайн",
    room: "Номер", checkin: "Заезд", checkout: "Выезд", guests: "Гостей",
    stepIn: "Нажмите на дату заезда", stepOut: "Теперь нажмите на дату выезда", stepDone: "{in} → {out} · ночей: {n}",
    outBlocked: "Позже выехать нельзя: следующая ночь занята. Выберите более раннюю дату выезда или другую дату заезда.",
    svcTitle: "Трансферы и туры", svcLead: "Закажем такси из аэропорта или поездку по Армении на день. Оставьте заявку — оплата на месте.",
    order: "Заказать", soon: "Скоро", photosN: "{n} фото", perCar: "за машину", perPerson: "с человека", upTo: "до {n} человек",
    needTransfer: "Нужен трансфер из аэропорта", flightNo: "Номер рейса и время прилёта (необязательно)",
    direction: "Направление", fromAirport: "Аэропорт → хостел", toAirport: "Хостел → аэропорт", svcDate: "Дата", svcTime: "Время",
    flightShort: "Номер рейса (необязательно)", persons: "Человек", emailOpt: "Email (необязательно)", comment: "Комментарий (необязательно)",
    payOnSpot: "· оплата на месте", sendRequest: "Отправить заявку", sending: "Отправляем…",
    svcDone: "✓ Заявка отправлена! Мы свяжемся с вами в WhatsApp или по телефону для подтверждения.",
    errSvcDate: "Выберите дату.", errSvcTime: "Укажите время.",
    galleryTitle: "Фотографии", availTitle: "Свободные места", lgFree: "свободно", lgFew: "мало мест", lgFull: "мест нет",
    availHint: "Нажмите день заезда, затем день выезда. Цифра — сколько мест свободно.",
    cardFree: "✓ Есть места на ваши даты", cardFreeN: "✓ Свободно на ваши даты: {n}", cardNone: "✕ Нет мест на ваши даты", optFull: "нет мест",
    errFullDates: "В эти даты в этом номере есть ночи без свободных мест. Выберите другие даты или номер.",
    errDayFull: "В этот день в этом номере мест нет.",
    otherGuests: "Имена остальных гостей (по одному в строке, необязательно)", name: "Имя и фамилия", email: "Email", phone: "Телефон / WhatsApp",
    agree: "Я согласен с", policiesLink: "условиями бронирования, оплаты и возврата",
    payMethod: "Способ оплаты", payCard: "Картой онлайн", payCardHint: "Visa, Mastercard, ArCa — на защищённой странице банка",
    payCash: "Наличными при заезде", payCashHint: "Оплата на ресепшене при заселении",
    bookCash: "Забронировать", booking: "Бронируем…",
    cashNote: "Предоплата не нужна. Место за вами, оплатите наличными при заселении.",
    total: "Итого", pay: "Перейти к оплате", paying: "Переходим в банк…",
    secureNote: "Оплата проходит на защищённой странице банка. Мы не видим и не храним данные вашей карты.",
    contactsTitle: "Контакты", address: "Адрес", addressValue: "проспект Комитаса, 54, Ереван 0051, Армения",
    phoneLabel: "Телефон", policiesShort: "Условия, оплата и возврат",
    nights: "ночей",
    errDates: "Выберите корректные даты (выезд позже заезда, не в прошлом).",
    errGuests: "Слишком много гостей для этого номера.",
    errName: "Укажите имя и фамилию.",
    errEmail: "Укажите правильный email, например name@mail.com.",
    errPhone: "Укажите номер телефона.",
    bookRoom: "Забронировать этот номер",
    scoreTitle: "К нам возвращаются.", scoreText: "Оценка гостей на Booking.com. Тихо, чисто и безопасно — идеальная база для поездки по Армении.", outOf: "из 10",
    scrollHint: "Листайте вниз ↓", roomsHint: "Нажмите на номер — бирка на ключе покажет его.", roomN: "Комната", bedsN: "кровати",
    confirmRule: "Важно: мы пришлём вам письмо со ссылкой для подтверждения брони — просто нажмите кнопку в письме. Если бронь не подтверждена минимум за 24 часа до заезда, она отменяется автоматически. При оплате картой удерживается штраф в размере стоимости первой ночи.",
    errFields: "Заполните все поля правильно.",
    errAgree: "Подтвердите согласие с условиями.",
    errServer: "Что-то пошло не так. Попробуйте ещё раз или свяжитесь с нами.",
    errFull: "На эти даты мест нет. Выберите другие даты или номер."
  },
  hy: {
    heroTitle: "Ձեր տունը Երևանի սրտում",
    heroText: "Ժամանակակից և հանգիստ հոսթել Կոմիտասի պողոտայում՝ Booking.com-ի հյուրերի գնահատականը՝ 9,7։",
    heroBtn: "Ամրագրել",
    aboutTitle: "Մեր մասին",
    aboutText: "Elite Hostel-ը հարմարավետ, ժամանակակից վայր է՝ Երևանով զբոսնելուց հետո հանգստանալու համար։ Մենք առաջարկում ենք տեղեր ընդհանուր սենյակներում՝ խառը, տղամարդկանց և կանանց, հարմարավետ երկհարկանի մահճակալներով, ընդհանուր խոհանոց և հանգստի գոտի, որտեղ հեշտ է ծանոթանալ այլ ճանապարհորդների հետ։ Հանգիստ, մաքուր և անվտանգ՝ կատարյալ հենակետ Հայաստանով ճամփորդելու համար։",
    f1: "Անվճար Wi-Fi", f2: "Ընդհանուր խոհանոց և հանգստի գոտի", f3: "Օդորակիչ", f4: "Կողպվող պահարաններ",
    f5: "Վարագույր, վարդակ և լամպ յուրաքանչյուր մահճակալի մոտ", f6: "Անկողնային սպիտակեղենը ներառված է", f7: "Լվացքի մեքենա", f8: "Ուղեբեռի պահպանում",
    rulesTitle: "Օգտակար է իմանալ", r1: "Ժամանում՝ 14:00-ից", r2: "Մեկնում՝ մինչև 12:00", r3: "Ծխելն արգելված է",
    r4: "Առանց կենդանիների", r5: "Երեխաներ՝ 7 տարեկանից", r6: "Պարետային ժամ՝ 21:00-ից մինչև 09:00",
    near: "Կասկադ — 3,9 կմ · Հանրապետության հրապարակ — 5 կմ · Զվարթնոց օդանավակայան — 13 կմ", mapBtn: "Բացել քարտեզում",
    roomsTitle: "Սենյակներ և գներ",
    perNightBed: "մեկ գիշեր / մահճակալ", perNightRoom: "մեկ գիշեր / սենյակ", photoSoon: "Լուսանկարը շուտով",
    bookTitle: "Ամրագրում և առցանց վճարում",
    room: "Սենյակ", checkin: "Ժամանում", checkout: "Մեկնում", guests: "Հյուրեր",
    stepIn: "Սեղմեք ժամանման ամսաթվի վրա", stepOut: "Այժմ սեղմեք մեկնման ամսաթվի վրա", stepDone: "{in} → {out} · գիշեր՝ {n}",
    outBlocked: "Ավելի ուշ մեկնել հնարավոր չէ․ հաջորդ գիշերը զբաղված է։ Ընտրեք ավելի վաղ մեկնման ամսաթիվ կամ այլ ժամանման օր։",
    svcTitle: "Տրանսֆերներ և տուրեր", svcLead: "Կկազմակերպենք տաքսի օդանավակայանից կամ մեկօրյա ուղևորություն Հայաստանով։ Թողեք հայտ՝ վճարումը տեղում։",
    order: "Պատվիրել", soon: "Շուտով", photosN: "{n} լուսանկար", perCar: "մեկ մեքենայի համար", perPerson: "մեկ անձի համար", upTo: "մինչև {n} անձ",
    needTransfer: "Անհրաժեշտ է տրանսֆեր օդանավակայանից", flightNo: "Չվերթի համարը և ժամանման ժամը (ըստ ցանկության)",
    direction: "Ուղղություն", fromAirport: "Օդանավակայան → հոսթել", toAirport: "Հոսթել → օդանավակայան", svcDate: "Ամսաթիվ", svcTime: "Ժամ",
    flightShort: "Չվերթի համարը (ըստ ցանկության)", persons: "Անձ", emailOpt: "Էլ. փոստ (ըստ ցանկության)", comment: "Մեկնաբանություն (ըստ ցանկության)",
    payOnSpot: "· վճարում տեղում", sendRequest: "Ուղարկել հայտը", sending: "Ուղարկվում է…",
    svcDone: "✓ Հայտն ուղարկված է։ Մենք կկապվենք ձեզ հետ WhatsApp-ով կամ հեռախոսով՝ հաստատելու համար։",
    errSvcDate: "Ընտրեք ամսաթիվը։", errSvcTime: "Նշեք ժամը։",
    galleryTitle: "Լուսանկարներ", availTitle: "Ազատ տեղեր", lgFree: "ազատ", lgFew: "քիչ տեղ", lgFull: "տեղ չկա",
    availHint: "Սեղմեք ժամանման օրը, ապա մեկնման օրը։ Թիվը ցույց է տալիս ազատ տեղերը։",
    cardFree: "✓ Ձեր ամսաթվերին տեղ կա", cardFreeN: "✓ Ազատ է ձեր ամսաթվերին՝ {n}", cardNone: "✕ Ձեր ամսաթվերին տեղ չկա", optFull: "տեղ չկա",
    errFullDates: "Այս ամսաթվերին այս սենյակում կան գիշերներ առանց ազատ տեղերի։ Ընտրեք այլ ամսաթվեր կամ սենյակ։",
    errDayFull: "Այս օրը այս սենյակում տեղ չկա։",
    otherGuests: "Մյուս հյուրերի անունները (յուրաքանչյուրը նոր տողում, ըստ ցանկության)", name: "Անուն ազգանուն", email: "Էլ. փոստ", phone: "Հեռախոս / WhatsApp",
    agree: "Ես համաձայն եմ", policiesLink: "ամրագրման, վճարման և վերադարձի պայմաններին",
    payMethod: "Վճարման եղանակ", payCard: "Քարտով առցանց", payCardHint: "Visa, Mastercard, ArCa — բանկի պաշտպանված էջում",
    payCash: "Կանխիկ ժամանելիս", payCashHint: "Վճարում ընդունարանում՝ բնակեցման ժամանակ",
    bookCash: "Ամրագրել", booking: "Ամրագրում…",
    cashNote: "Կանխավճար պետք չէ։ Տեղը ձերն է, վճարեք կանխիկ բնակեցման ժամանակ։",
    total: "Ընդամենը", pay: "Անցնել վճարման", paying: "Անցում բանկ…",
    secureNote: "Վճարումը կատարվում է բանկի պաշտպանված էջում։ Մենք չենք տեսնում և չենք պահում ձեր քարտի տվյալները։",
    contactsTitle: "Կոնտակտներ", address: "Հասցե", addressValue: "Կոմիտասի պողոտա 54, Երևան 0051, Հայաստան",
    phoneLabel: "Հեռախոս", policiesShort: "Պայմաններ, վճարում և վերադարձ",
    nights: "գիշեր",
    errDates: "Ընտրեք ճիշտ ամսաթվեր (մեկնումը ժամանումից հետո, ոչ անցյալում)։",
    errGuests: "Այս սենյակի համար հյուրերը շատ են։",
    errName: "Նշեք անունը և ազգանունը։",
    errEmail: "Նշեք ճիշտ էլ. փոստ, օրինակ՝ name@mail.com։",
    errPhone: "Նշեք հեռախոսահամարը։",
    bookRoom: "Ամրագրել այս սենյակը",
    scoreTitle: "Հյուրերը վերադառնում են։", scoreText: "Հյուրերի գնահատականը Booking.com-ում։ Հանգիստ, մաքուր և անվտանգ՝ կատարյալ հենակետ Հայաստանով ճամփորդելու համար։", outOf: "10-ից",
    scrollHint: "Թերթեք ներքև ↓", roomsHint: "Սեղմեք սենյակի վրա՝ բանալու պիտակը ցույց կտա այն։", roomN: "Սենյակ", bedsN: "մահճակալներ",
    confirmRule: "Կարևոր է․ մենք ձեզ կուղարկենք նամակ՝ ամրագրումը հաստատելու հղումով․ պարզապես սեղմեք նամակի կոճակը։ Եթե ամրագրումը չի հաստատվում ժամանումից առնվազն 24 ժամ առաջ, այն ինքնաբերաբար չեղարկվում է։ Քարտով վճարման դեպքում պահվում է տուգանք՝ առաջին գիշերվա արժեքի չափով։",
    errFields: "Խնդրում ենք ճիշտ լրացնել բոլոր դաշտերը։",
    errAgree: "Խնդրում ենք ընդունել պայմանները։",
    errServer: "Ինչ-որ բան սխալ գնաց։ Փորձեք կրկին կամ կապվեք մեզ հետ։",
    errFull: "Այս ամսաթվերին ազատ տեղեր չկան։ Ընտրեք այլ ամսաթվեր կամ սենյակ։"
  }
};

let lang = "en";
let config = null;
let services = null;              // transfers & tours catalog
let svcCurrent = null;
let avail = null;                 // { from, days, rooms: { id: { capacity, free: [...] } } }
let calMonth = null;              // first day of the shown month (UTC ms)

function t(key) { return (T[lang] && T[lang][key]) || T.en[key] || key; }

function savedLang() {
  try { return localStorage.getItem("lang"); } catch (e) { return null; }
}
function saveLang(l) {
  try { localStorage.setItem("lang", l); } catch (e) { /* storage unavailable */ }
}

function applyLang(l) {
  lang = T[l] ? l : "en";
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll(".lang button").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  saveLang(lang);
  if (config) { renderRooms(); renderGallery(); renderServices(); updateTotal(); updatePayUi(); updateAvailUi(); }
}

function money(n) {
  return new Intl.NumberFormat("en-US").format(n) + " ֏";
}

// ---------- Rooms ----------
function renderRooms() {
  const list = document.getElementById("roomList");
  const select = document.getElementById("roomSelect");
  const current = select.value;
  list.replaceChildren();
  select.replaceChildren();
  let bedFrom = 1;
  config.rooms.forEach((r, idx) => {
    const beds = (r.rooms || 1) * (r.bedsPerRoom || r.capacity || 1);
    const range = bedFrom + "–" + (bedFrom + beds - 1);
    bedFrom += beds;
    const card = document.createElement("article");
    card.className = "room";
    card.dataset.room = r.id;
    card.addEventListener("click", (e) => {
      if (e.target.closest("button, img")) return;
      document.getElementById("roomSelect").value = r.id;
      updateTotal(); updateAvailUi();
      document.getElementById("roomSelect").dispatchEvent(new Event("roompick"));
    });
    const ph = document.createElement("div");
    ph.className = "ph";
    if (r.photo) {
      const img = document.createElement("img");
      img.src = r.photo;
      img.alt = r.name[lang] || r.name.en;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("click", () => openLightbox((config.gallery || []).findIndex(g => g.src === r.photo)));
      ph.classList.add("has-photo");
      ph.append(img);
    } else {
      ph.textContent = t("photoSoon");
    }
    const body = document.createElement("div");
    body.className = "body";
    const h = document.createElement("h3");
    h.textContent = r.name[lang] || r.name.en;
    const num = document.createElement("div");
    num.className = "room-no";
    num.textContent = t("roomN") + " " + (idx + 1) + " · " + t("bedsN") + " " + range;
    const p = document.createElement("p");
    p.textContent = r.desc[lang] || r.desc.en;
    const price = document.createElement("div");
    price.className = "price";
    price.textContent = money(r.pricePerNight) + " " + (r.perRoom ? t("perNightRoom") : t("perNightBed"));
    const pick = document.createElement("button");
    pick.type = "button";
    pick.className = "btn small";
    pick.textContent = t("bookRoom");
    pick.addEventListener("click", () => {
      const sel = document.getElementById("roomSelect");
      sel.value = r.id;
      updateTotal();
      updateAvailUi();
      document.getElementById("book").scrollIntoView({ behavior: "smooth", block: "start" });

    });
    const badge = document.createElement("div");
    badge.className = "avail-badge";
    badge.dataset.room = r.id;
    body.append(h, num, p, price, badge, pick);
    card.append(ph, body);
    list.append(card);

    const opt = document.createElement("option");
    opt.value = r.id;
    opt.textContent = "№" + (idx + 1) + " · " + (r.name[lang] || r.name.en) + " — " + money(r.pricePerNight);
    select.append(opt);
  });
  if (current) select.value = current;
}

// ---------- Transfers & tours ----------
function svcPriceText(sv) {
  return money(sv.price) + " " + (sv.per === "car" ? t("perCar") : t("perPerson"))
    + (sv.per === "car" && sv.maxPersons ? " · " + t("upTo").replace("{n}", sv.maxPersons) : "");
}

function renderServices() {
  const box = document.getElementById("svcList");
  const list = (services && services.services) || [];
  document.getElementById("services").hidden = list.length === 0;
  box.replaceChildren(...list.map(sv => {
    const card = document.createElement("article");
    card.className = "svc-card " + sv.type;
    const icon = document.createElement("div");
    icon.className = "svc-icon";
    // constant SVG markup (no guest data) — gold line icons
    icon.innerHTML = sv.type === "transfer"
      ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#e9c46a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M3 17v-4l2.2-5.2A2 2 0 0 1 7 6.5h10a2 2 0 0 1 1.8 1.3L21 13v4"/><path d="M3 13h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>'
      : '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#e9c46a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5l1.5 1 1.5-1"/><circle cx="18" cy="5" r="2"/></svg>';
    const body = document.createElement("div");
    body.className = "svc-body";
    const h = document.createElement("h3"); h.textContent = sv.name[lang] || sv.name.en;
    if (sv.soon) {
      const tag = document.createElement("span"); tag.className = "soon-tag"; tag.textContent = t("soon");
      h.append(" ", tag);
    }
    const p = document.createElement("p"); p.textContent = sv.desc[lang] || sv.desc.en;
    const meta = document.createElement("div"); meta.className = "svc-meta";
    meta.textContent = svcPriceText(sv) + (sv.duration ? " · " + (sv.duration[lang] || sv.duration.en) : "");
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "btn small";
    if (sv.soon) { btn.disabled = true; btn.textContent = t("soon"); }
    else { btn.textContent = t("order"); btn.addEventListener("click", () => openService(sv.id)); }
    body.append(h, p, meta, btn);
    const photos = Array.isArray(sv.photos) ? sv.photos : [];
    if (photos.length) {
      card.classList.add("has-photo");
      const cover = document.createElement("button");
      cover.type = "button"; cover.className = "svc-cover";
      const img = document.createElement("img");
      img.src = photos[0].src.replace(/\.webp$/, "-sm.webp");
      img.alt = photos[0].alt[lang] || photos[0].alt.en;
      img.loading = "lazy"; img.decoding = "async";
      cover.append(img);
      if (photos.length > 1) {
        const cnt = document.createElement("span"); cnt.className = "svc-count";
        cnt.textContent = t("photosN").replace("{n}", photos.length);
        cover.append(cnt);
      }
      cover.addEventListener("click", () => openLightbox(0, photos));
      card.append(cover, body);
    } else {
      card.append(icon, body);
    }
    return card;
  }));
  const air = list.find(x => x.id === "airport");
  document.getElementById("transferPrice").textContent = air ? "(" + svcPriceText(air) + ")" : "";
  document.querySelector(".transfer-check").hidden = !air;
}

function updateSvcTotal() {
  const f = document.getElementById("svcForm");
  if (!svcCurrent) return;
  const n = Math.max(1, parseInt(f.persons.value, 10) || 1);
  document.getElementById("svcTotal").textContent = money(svcCurrent.per === "person" ? svcCurrent.price * n : svcCurrent.price);
}

function openService(id) {
  svcCurrent = services.services.find(x => x.id === id);
  const f = document.getElementById("svcForm");
  f.reset();
  document.getElementById("svcName").textContent = svcCurrent.name[lang] || svcCurrent.name.en;
  document.getElementById("svcPrice").textContent = svcPriceText(svcCurrent);
  const isTransfer = svcCurrent.type === "transfer";
  document.getElementById("dirBox").hidden = !isTransfer;
  document.getElementById("svcFlightBox").hidden = !isTransfer;
  f.persons.max = svcCurrent.maxPersons || 20;
  f.date.min = new Date().toISOString().slice(0, 10);
  // prefill from the booking form if the guest already typed it
  const b = document.getElementById("bookForm");
  f.name.value = b.name.value; f.phone.value = b.phone.value; f.email.value = b.email.value;
  if (b.checkIn.value) f.date.value = b.checkIn.value;
  document.getElementById("svcError").textContent = "";
  document.getElementById("svcError").classList.remove("ok");
  const sub = document.getElementById("svcSubmit");
  sub.hidden = false; sub.disabled = false; sub.textContent = t("sendRequest");
  updateSvcTotal();
  document.getElementById("svcModal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeService() {
  document.getElementById("svcModal").hidden = true;
  document.body.style.overflow = "";
}

async function onServiceSubmit(e) {
  e.preventDefault();
  const f = e.target;
  const err = document.getElementById("svcError");
  const sub = document.getElementById("svcSubmit");
  err.textContent = ""; err.classList.remove("ok");
  f.querySelectorAll(".invalid").forEach(x => x.classList.remove("invalid"));
  const bad = (field, key) => { err.textContent = t(key); field.classList.add("invalid"); field.focus(); };
  if (!f.date.value) return bad(f.date, "errSvcDate");
  if (svcCurrent.type === "transfer" && !f.time.value) return bad(f.time, "errSvcTime");
  if (f.name.value.trim().length < 2) return bad(f.name, "errName");
  if (f.phone.value.replace(/\D/g, "").length < 6) return bad(f.phone, "errPhone");
  if (f.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.email.value.trim())) return bad(f.email, "errEmail");

  sub.disabled = true; sub.textContent = t("sending");
  try {
    const res = await fetch("/api/service-request", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId: svcCurrent.id, direction: f.direction.value, date: f.date.value, time: f.time.value,
        flight: f.flight.value.trim(), persons: parseInt(f.persons.value, 10), name: f.name.value.trim(),
        phone: f.phone.value.trim(), email: f.email.value.trim(), comment: f.comment.value.trim(),
        website: f.website.value, lang
      })
    });
    if (!res.ok) throw new Error();
    err.textContent = t("svcDone"); err.classList.add("ok");
    sub.hidden = true;
  } catch (ex) {
    err.textContent = t("errServer");
    sub.disabled = false; sub.textContent = t("sendRequest");
  }
}

// ---------- Gallery ----------
let lbIndex = 0;

function renderGallery() {
  const grid = document.getElementById("galleryGrid");
  const items = (config && config.gallery) || [];
  document.getElementById("gallery").hidden = items.length === 0;
  grid.replaceChildren(...items.map((g, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "g-item";
    const img = document.createElement("img");
    img.src = g.src.replace(/\.webp$/, "-sm.webp");
    img.alt = g.alt[lang] || g.alt.en;
    img.loading = "lazy";
    img.decoding = "async";
    b.append(img);
    b.addEventListener("click", () => openLightbox(i));
    return b;
  }));
}

let lbItems = [];

function showLightbox() {
  const g = lbItems[lbIndex];
  const img = document.getElementById("lbImg");
  img.src = g.src;
  img.alt = g.alt[lang] || g.alt.en;
  document.getElementById("lbCap").textContent = `${img.alt} · ${lbIndex + 1}/${lbItems.length}`;
}

// items: optional list of {src, alt} (tour photos); default — the hostel gallery
function openLightbox(i, items) {
  lbItems = items || (config && config.gallery) || [];
  if (!lbItems.length || i < 0) return;
  lbIndex = i;
  showLightbox();
  document.getElementById("lightbox").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  document.getElementById("lightbox").hidden = true;
  document.body.style.overflow = "";
}

function stepLightbox(d) {
  const n = lbItems.length;
  if (!n) return;
  lbIndex = (lbIndex + d + n) % n;
  showLightbox();
}

// ---------- Availability ----------
const DAY = 864e5;
const isoOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const msOf = (iso) => Date.parse(iso + "T00:00:00Z");
const todayIso = () => new Date().toISOString().slice(0, 10);

function freeOn(roomId, iso) {
  if (!avail || !avail.rooms[roomId]) {
    // No availability data (e.g. network error): treat future days as free — the server re-checks anyway.
    const room = config && config.rooms.find(r => r.id === roomId);
    return room && iso >= todayIso() ? room.capacity : null;
  }
  const i = Math.round((msOf(iso) - msOf(avail.from)) / DAY);
  const arr = avail.rooms[roomId].free;
  return i >= 0 && i < arr.length ? arr[i] : null;
}

function needFor(room, guests) { return room.perRoom ? 1 : Math.max(1, guests || 1); }

// Smallest number of free places over all nights of the stay (null = unknown).
function minFree(roomId, checkIn, checkOut) {
  if (!avail || !checkIn || !checkOut || checkOut <= checkIn) return null;
  let min = Infinity;
  for (let d = msOf(checkIn); d < msOf(checkOut); d += DAY) {
    const f = freeOn(roomId, isoOf(d));
    if (f === null) return null;
    min = Math.min(min, f);
  }
  return min;
}

const fmtDMY = (iso) => iso ? iso.slice(8, 10) + "." + iso.slice(5, 7) + "." + iso.slice(0, 4) : "—";

// Latest possible check-out for a given check-in: the day after the last free night in a row.
function lastCheckout(room, checkIn, need) {
  let d = msOf(checkIn);
  for (let i = 0; i < (config.maxNights || 30); i++) {
    const f = freeOn(room.id, isoOf(d));
    if (f === null || f < need) break;
    d += DAY;
  }
  return isoOf(d);
}

function setStatus(text, isError) {
  const el = document.getElementById("calStatus");
  el.textContent = text;
  el.classList.toggle("err", !!isError);
}

function updateDateBoxes() {
  const f = document.getElementById("bookForm");
  document.getElementById("inText").textContent = fmtDMY(f.checkIn.value);
  document.getElementById("outText").textContent = fmtDMY(f.checkOut.value);
  document.getElementById("inBox").classList.toggle("active", !f.checkIn.value || !!f.checkOut.value);
  document.getElementById("outBox").classList.toggle("active", !!f.checkIn.value && !f.checkOut.value);
}

function currentRoom() {
  const f = document.getElementById("bookForm");
  return config && config.rooms.find(r => r.id === f.roomId.value);
}

function renderCalendar() {
  if (!config) return;
  const f = document.getElementById("bookForm");
  const room = currentRoom();
  const need = needFor(room, parseInt(f.guests.value, 10));
  const loc = lang === "hy" ? "hy-AM" : lang;
  if (calMonth === null) {
    const base = new Date(f.checkIn.value ? msOf(f.checkIn.value) : Date.now());
    calMonth = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), 1);
  }
  const m = new Date(calMonth);
  const monthName = new Intl.DateTimeFormat(loc, { month: "long", timeZone: "UTC" }).format(m);
  document.getElementById("calMonth").textContent =
    monthName.charAt(0).toUpperCase() + monthName.slice(1) + " " + m.getUTCFullYear();

  // weekday names, Monday first
  const dow = document.getElementById("calDow");
  dow.replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const d = document.createElement("span");
    d.textContent = new Intl.DateTimeFormat(loc, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i)));
    return d;
  }));

  const cal = document.getElementById("cal");
  const cells = [];
  const offset = (m.getUTCDay() + 6) % 7;
  for (let i = 0; i < offset; i++) cells.push(Object.assign(document.createElement("span"), { className: "cal-empty" }));
  const daysInMonth = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0)).getUTCDate();
  const tIso = todayIso(), ci = f.checkIn.value, co = f.checkOut.value;
  const choosingOut = ci && !co;
  const maxOut = choosingOut && room ? lastCheckout(room, ci, need) : null;
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = isoOf(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), d));
    const free = room ? freeOn(room.id, iso) : null;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cal-day";
    const past = iso < tIso;
    if (past || free === null) b.classList.add("off");
    else if (free < need) b.classList.add("full");
    else if (free <= Math.max(need, Math.ceil(room.capacity / 3))) b.classList.add("few");
    else b.classList.add("free");
    if (iso === ci) b.classList.add("sel-in");
    if (iso === co) b.classList.add("sel-out");
    if (ci && co && iso > ci && iso < co) b.classList.add("in-range");
    if (iso === tIso) b.classList.add("today");
    if (choosingOut && iso > maxOut) b.classList.add("blocked");
    if (choosingOut && iso > ci && iso <= maxOut) b.classList.add("can-out");
    const num = document.createElement("b"); num.textContent = String(d);
    const sub = document.createElement("small");
    sub.textContent = past || free === null ? "" : free < need ? "✕" : String(free);
    b.append(num, sub);
    b.disabled = past || free === null;
    b.addEventListener("click", () => pickDay(iso));
    cells.push(b);
  }
  cal.replaceChildren(...cells);
  const first = avail ? msOf(avail.from) : Date.now(), last = avail ? first + (avail.days - 1) * DAY : Date.now() + 365 * DAY;
  document.getElementById("calPrev").disabled = calMonth <= Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1);
  document.getElementById("calNext").disabled = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1) > last;
}

function pickDay(iso) {
  const f = document.getElementById("bookForm");
  document.getElementById("formError").textContent = "";
  const room = currentRoom();
  const need = needFor(room, parseInt(f.guests.value, 10));
  const ci = f.checkIn.value, co = f.checkOut.value;

  if (ci && !co && iso > ci) {
    // second tap: check-out
    if (iso > lastCheckout(room, ci, need)) { setStatus(t("outBlocked"), true); return; }
    f.checkOut.value = iso;
  } else {
    // first tap (or starting over): check-in
    if ((freeOn(room.id, iso) ?? 0) < need) { setStatus(t("errDayFull"), true); return; }
    f.checkIn.value = iso;
    f.checkOut.value = "";
  }
  updateTotal();
  updateAvailUi();
}

function stepText() {
  const f = document.getElementById("bookForm");
  const ci = f.checkIn.value, co = f.checkOut.value;
  if (!ci) return t("stepIn");
  if (!co) return t("stepOut");
  return t("stepDone").replace("{in}", fmtDMY(ci)).replace("{out}", fmtDMY(co))
    .replace("{n}", Math.round((msOf(co) - msOf(ci)) / DAY));
}

// Room cards + select options show whether the chosen dates are available.
function updateAvailUi() {
  if (!config) return;
  const f = document.getElementById("bookForm");
  const guests = parseInt(f.guests.value, 10) || 1;
  const ci = f.checkIn.value, co = f.checkOut.value;
  config.rooms.forEach((r, idx) => {
    const mf = minFree(r.id, ci, co);
    const badge = document.querySelector(`.avail-badge[data-room="${r.id}"]`);
    const opt = document.querySelector(`#roomSelect option[value="${r.id}"]`);
    const ok = mf === null ? null : mf >= needFor(r, guests);
    if (badge) {
      badge.className = "avail-badge " + (ok === null ? "" : ok ? "ok" : "no");
      badge.textContent = ok === null ? "" : ok ? (r.perRoom ? t("cardFree") : t("cardFreeN").replace("{n}", mf)) : t("cardNone");
    }
    if (opt) opt.textContent = "№" + (idx + 1) + " · " + (r.name[lang] || r.name.en) + " — " + money(r.pricePerNight) + (ok === false ? " · " + t("optFull") : "");
  });
  updateDateBoxes();
  setStatus(stepText(), false);
  renderCalendar();
}

// ---------- Price (display only; the server recalculates) ----------
function nightsBetween(a, b) {
  const d1 = new Date(a + "T00:00:00Z"), d2 = new Date(b + "T00:00:00Z");
  return Math.round((d2 - d1) / 86400000);
}

function calc() {
  const f = document.getElementById("bookForm");
  const room = config.rooms.find(r => r.id === f.roomId.value);
  const n = nightsBetween(f.checkIn.value, f.checkOut.value);
  const g = parseInt(f.guests.value, 10);
  if (!room || !(n > 0) || !(g > 0)) return null;
  const units = room.perRoom ? 1 : g;
  return { nights: n, total: room.pricePerNight * n * units, room, guests: g };
}

function isCash() {
  const f = document.getElementById("bookForm");
  return f.paymentMethod.value === "cash";
}

// Button and note text depend on the chosen payment method.
function updatePayUi() {
  const btn = document.getElementById("payBtn");
  const note = document.getElementById("payNote");
  btn.dataset.i18n = isCash() ? "bookCash" : "pay";
  note.dataset.i18n = isCash() ? "cashNote" : "secureNote";
  btn.textContent = t(btn.dataset.i18n);
  note.textContent = t(note.dataset.i18n);
}

function updateOtherGuests() {
  const f = document.getElementById("bookForm");
  document.getElementById("otherGuestsBox").hidden = !(parseInt(f.guests.value, 10) > 1);
}

function updateTotal() {
  const c = calc();
  document.getElementById("total").textContent = c ? money(c.total) + " · " + t("nights") + ": " + c.nights : "—";
}

// ---------- Submit ----------
async function onSubmit(e) {
  e.preventDefault();
  const f = e.target;
  const err = document.getElementById("formError");
  const btn = document.getElementById("payBtn");
  err.textContent = "";

  const c = calc();
  const today = new Date().toISOString().slice(0, 10);
  if (!c || f.checkIn.value < today || c.nights > config.maxNights) {
    err.textContent = t("errDates");
    setStatus(t("errDates"), true);
    document.getElementById("avail").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (c.guests > c.room.maxGuests) { err.textContent = t("errGuests"); return; }
  const mf = minFree(c.room.id, f.checkIn.value, f.checkOut.value);
  if (mf !== null && mf < needFor(c.room, c.guests)) { err.textContent = t("errFullDates"); return; }
  const bad = (field, key) => {
    err.textContent = t(key);
    field.classList.add("invalid");
    field.focus();
    field.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  f.querySelectorAll(".invalid").forEach(x => x.classList.remove("invalid"));
  if (f.name.value.trim().length < 2) return bad(f.name, "errName");
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.email.value.trim())) return bad(f.email, "errEmail");
  if (f.phone.value.replace(/\D/g, "").length < 6) return bad(f.phone, "errPhone");
  if (!f.agree.checked) return bad(f.agree, "errAgree");

  btn.disabled = true;
  btn.textContent = isCash() ? t("booking") : t("paying");
  try {
    const res = await fetch("/api/create-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: f.roomId.value,
        checkIn: f.checkIn.value,
        checkOut: f.checkOut.value,
        guests: c.guests,
        name: f.name.value.trim(),
        email: f.email.value.trim(),
        phone: f.phone.value.trim(),
        website: f.website.value,
        paymentMethod: f.paymentMethod.value,
        transfer: f.transfer.checked,
        flight: f.transfer.checked ? f.flight.value.trim() : "",
        otherGuests: c.guests > 1 ? f.otherGuests.value.split("\n").map(x => x.trim()).filter(Boolean).slice(0, c.guests - 1) : [],
        lang
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.redirectUrl) throw new Error(data.error || "server");
    window.location.assign(data.redirectUrl);
  } catch (ex) {
    err.textContent = ex.message === "no_availability" ? t("errFull") : t("errServer");
    btn.disabled = false;
    updatePayUi();
  }
}

// ---------- Start ----------
async function init() {
  document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  const browser = (navigator.language || "en").slice(0, 2);
  lang = savedLang() || (browser === "ru" ? "ru" : browser === "hy" ? "hy" : "en");

  try {
    const res = await fetch("/rooms.json", { cache: "no-cache" });
    config = await res.json();
  } catch (e) {
    config = window.__ROOMS__ || { rooms: [], maxNights: 30 };
  }

  try {
    const res = await fetch("/services.json", { cache: "no-cache" });
    services = await res.json();
  } catch (e) { services = window.__SERVICES__ || null; }
  if (!services && window.__SERVICES__) services = window.__SERVICES__;

  document.getElementById("svcForm").addEventListener("submit", onServiceSubmit);
  document.getElementById("svcForm").addEventListener("input", updateSvcTotal);
  document.getElementById("svcClose").addEventListener("click", closeService);
  document.getElementById("svcModal").addEventListener("click", (e) => { if (e.target.id === "svcModal") closeService(); });
  document.getElementById("bookForm").transfer.addEventListener("change", (e) => {
    document.getElementById("flightBox").hidden = !e.target.checked;
  });

  try {
    const res = await fetch("/api/availability", { cache: "no-cache" });
    if (res.ok) avail = await res.json();
  } catch (e) { avail = window.__AVAIL__ || null; }
  if (!avail && window.__AVAIL__) avail = window.__AVAIL__;

  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lbNext").addEventListener("click", () => stepLightbox(1));
  document.getElementById("lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("lightbox").hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
  // swipe left/right in the lightbox
  let sx = null;
  document.getElementById("lightbox").addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  document.getElementById("lightbox").addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
    sx = null;
  });
  document.getElementById("inBox").addEventListener("click", () => {
    const f2 = document.getElementById("bookForm");
    f2.checkIn.value = ""; f2.checkOut.value = "";
    updateTotal(); updateAvailUi();
    document.getElementById("avail").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  document.getElementById("outBox").addEventListener("click", () => {
    const f2 = document.getElementById("bookForm");
    if (f2.checkOut.value) { f2.checkOut.value = ""; updateTotal(); updateAvailUi(); }
    document.getElementById("avail").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  document.getElementById("calPrev").addEventListener("click", () => {
    const m = new Date(calMonth); calMonth = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() - 1, 1); renderCalendar();
  });
  document.getElementById("calNext").addEventListener("click", () => {
    const m = new Date(calMonth); calMonth = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1); renderCalendar();
  });

  const f = document.getElementById("bookForm");
  const today = new Date().toISOString().slice(0, 10);
  f.checkIn.min = today;
  f.checkOut.min = today;
  ["change", "input"].forEach(ev => f.addEventListener(ev, () => { updateTotal(); updatePayUi(); updateOtherGuests(); updateAvailUi(); }));
  f.addEventListener("submit", onSubmit);
  document.querySelectorAll("[data-go-book]").forEach(b => b.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("book").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  f.addEventListener("input", (e) => e.target.classList && e.target.classList.remove("invalid"));

  applyLang(lang);
}

document.addEventListener("DOMContentLoaded", init);
