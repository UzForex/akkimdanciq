const TelegramBot = require('node-telegram-bot-api');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Bot tokenini o'rnating
const TOKEN = 'YOUR_BOT_TOKEN_HERE';
const ADMIN_PHONE = 'YOUR_PHONE_NUMBER'; // +998901234567 formatda

// Botni yaratish
const bot = new TelegramBot(TOKEN, { polling: true });

// Ma'lumotlar bazasini sozlash
const dbPath = path.join(__dirname, 'courses.db');
const db = new sqlite3.Database(dbPath);

// Jadval yaratish
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      first_name TEXT,
      last_name TEXT,
      phone TEXT,
      course TEXT,
      reg_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// Foydalanuvchi holatlarini saqlash
const userStates = new Map();

// Asosiy menyu
const mainKeyboard = {
  reply_markup: {
    keyboard: [
      ["📚 Kurslar haqida ma'lumot"],
      ["👨‍🏫 Ustozlar", "💰 Kurs narxlari"],
      ["📝 Ro'yxatdan o'tish"]
    ],
    resize_keyboard: true
  }
};

// Kurslar menyusi
const coursesKeyboard = {
  reply_markup: {
    keyboard: [
      ["Python dasturlash", "Web dasturlash"],
      ["Mobile dasturlash", "Data Science"],
      ["🔙 Orqaga"]
    ],
    resize_keyboard: true
  }
};

// Telefon raqam so'rash
const phoneKeyboard = {
  reply_markup: {
    keyboard: [
      [{ text: "📞 Telefon raqamini jo'natish", request_contact: true }],
      ["🔙 Orqaga"]
    ],
    resize_keyboard: true
  }
};

// Start komandasi
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const welcomeText = `
🎓 *O'quv Markaziga Xush Kelibsiz!*

*Bizning o'quv markazimizda siz:*
• Tajribali ustozlar
• Zamonaviy o'quv dasturlari
• Qulay narxlar
• Qulay o'quv jadvali

ni topasiz!

Quyidagi menyudan kerakli bo'limni tanlang 👇
  `;

  bot.sendMessage(chatId, welcomeText, {
    parse_mode: 'Markdown',
    ...mainKeyboard
  });
});

// Kurslar haqida ma'lumot
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === "📚 Kurslar haqida ma'lumot") {
    const infoText = `
📚 *Kurslar haqida ma'lumot:*

*Dasturlash kurslari:*
• Python dasturlash - 6 oy
• Web dasturlash - 8 oy  
• Mobile dasturlash - 7 oy
• Data Science - 9 oy

*Davomiylik:* 
• Haftasiga 3-4 marta
• Kuniga 2 soat
• Amaliy mashg'ulotlar

*O'quv shakli:* 
• Offline (o'quv markazida)
• Online (Zoom orqali)
    `;

    bot.sendMessage(chatId, infoText, { parse_mode: 'Markdown' });
  }
});

// Ustozlar haqida
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === "👨‍🏫 Ustozlar") {
    const teachersText = `
👨‍🏫 *Bizning ustozlar:*

*Azizov Alijon*
• 5 yillik tajriba
• Python, Django mutaxassisi
• 100+ bitiruvchi

*Nosirova Malika*
• 4 yillik tajriba  
• Frontend mutaxassisi
• React, JavaScript

*Karimov Behruz*
• 6 yillik tajriba
• Mobile development
• Flutter, React Native

*Yusupova Dilorom*
• 7 yillik tajriba
• Data Science mutaxassisi
• Python, ML, AI
    `;

    bot.sendMessage(chatId, teachersText, { parse_mode: 'Markdown' });
  }
});

// Kurs narxlari
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === "💰 Kurs narxlari") {
    const pricesText = `
💰 *Kurs narxlari:*

*Python dasturlash:*
• 6 oy - 2,400,000 so'm
• Oylik to'lov: 400,000 so'm

*Web dasturlash:*
• 8 oy - 3,200,000 so'm
• Oylik to'lov: 400,000 so'm

*Mobile dasturlash:*
• 7 oy - 2,800,000 so'm
• Oylik to'lov: 400,000 so'm

*Data Science:*
• 9 oy - 4,500,000 so'm
• Oylik to'lov: 500,000 so'm

💡 *Chegirmalar:*
• 2 ta kurs uchun - 10% chegirma
• Oilaviy chegirma - 15%
• O'quvchilar uchun - 20%
    `;

    bot.sendMessage(chatId, pricesText, { parse_mode: 'Markdown' });
  }
});

// Ro'yxatdan o'tish boshlanishi
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === "📝 Ro'yxatdan o'tish") {
    userStates.set(chatId, { step: 'selecting_course' });
    bot.sendMessage(chatId, "Quyidagi kurslardan birini tanlang:", coursesKeyboard);
  }
});

// Orqaga tugmasi
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === "🔙 Orqaga") {
    userStates.delete(chatId);
    bot.sendMessage(chatId, "Asosiy menyuga qaytingiz:", mainKeyboard);
  }
});

// Kurs tanlanganda
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const userState = userStates.get(chatId);

  if (userState && userState.step === 'selecting_course' && 
      ["Python dasturlash", "Web dasturlash", "Mobile dasturlash", "Data Science"].includes(text)) {
    
    userState.step = 'entering_name';
    userState.course = text;
    userStates.set(chatId, userState);

    bot.sendMessage(chatId, "Ismingizni kiriting:", { reply_markup: { remove_keyboard: true } });
  }
});

// Ism qabul qilish
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const userState = userStates.get(chatId);

  if (userState && userState.step === 'entering_name') {
    userState.step = 'entering_last_name';
    userState.firstName = text;
    userStates.set(chatId, userState);

    bot.sendMessage(chatId, "Familyangizni kiriting:");
  }
});

// Familya qabul qilish
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const userState = userStates.get(chatId);

  if (userState && userState.step === 'entering_last_name') {
    userState.step = 'entering_phone';
    userState.lastName = text;
    userStates.set(chatId, userState);

    bot.sendMessage(chatId, "Telefon raqamingizni kiriting yoki tugmani bosing:", phoneKeyboard);
  }
});

// Telefon raqam qabul qilish
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const userState = userStates.get(chatId);

  if (userState && userState.step === 'entering_phone') {
    // Telefon raqamini tekshirish
    const phoneRegex = /^\+?[0-9]{10,13}$/;
    
    if (phoneRegex.test(text)) {
      completeRegistration(chatId, userState, text);
    } else {
      bot.sendMessage(chatId, "Iltimos, to'g'ri telefon raqamini kiriting:\nMisol: +998901234567", phoneKeyboard);
    }
  }
});

// Kontakt orqali telefon raqam
bot.on('contact', (msg) => {
  const chatId = msg.chat.id;
  const contact = msg.contact;
  const userState = userStates.get(chatId);

  if (userState && userState.step === 'entering_phone') {
    completeRegistration(chatId, userState, contact.phone_number);
  }
});

// Ro'yxatdan o'tishni yakunlash
function completeRegistration(chatId, userState, phone) {
  // Ma'lumotlarni bazaga saqlash
  const stmt = db.prepare(`
    INSERT INTO registrations (user_id, first_name, last_name, phone, course)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  stmt.run(chatId, userState.firstName, userState.lastName, phone, userState.course);
  stmt.finalize();

  // Adminga xabar yuborish
  const adminText = `
📝 *Yangi ro'yxatdan o'tish!*

👤 *Ism:* ${userState.firstName}
📖 *Familiya:* ${userState.lastName}
📞 *Telefon:* ${phone}
🎓 *Kurs:* ${userState.course}
🆔 *User ID:* ${chatId}
  `;

  // Adminga xabar yuborish (agar chat topilsa)
  bot.sendMessage(ADMIN_PHONE, adminText, { parse_mode: 'Markdown' })
    .catch(err => console.log('Admin chat topilmadi:', err));

  // Foydalanuvchaga tasdiqlash
  const successText = `
✅ *Ro'yxatdan muvaffaqiyatli o'tdingiz!*

*Ma'lumotlaringiz:*
👤 Ism: ${userState.firstName}
📖 Familiya: ${userState.lastName}
📞 Telefon: ${phone}
🎓 Kurs: ${userState.course}

Tez orada siz bilan bog'lanamiz! 📞
  `;

  bot.sendMessage(chatId, successText, { 
    parse_mode: 'Markdown',
    ...mainKeyboard 
  });

  // Holatni tozalash
  userStates.delete(chatId);
}

// Serverni ishga tushirish
const PORT = process.env.PORT || 3000;
require('http').createServer().listen(PORT, () => {
  console.log(`Bot ${PORT} portida ishga tushdi...`);
});

console.log('Bot ishga tushdi...');