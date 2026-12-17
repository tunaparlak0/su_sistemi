const crypto = require('crypto');

const formatMeterNo = (number) => {
    return String(number).padStart(6, '0');
};


const generateSubscriptionId = (number) => {
    return String(number);
};
const generateWorkerId = (name, surname) => {
  //Türkçe karakterleri İngilizce karşılıklarına dönüştüren yardımcı fonksiyon
  const removeTurkishChars = (str) => {
    if (!str) return '';
    return str
      .trim()
      .normalize("NFD") // Harfler ile aksanlarını ayırır
      .replace(/[\u0300-\u036f]/g, "") // Aksan işaretlerini siler
      .replace(/ı/g, 'i') 
      .replace(/İ/g, 'I'); 
  };

  const cleanName = removeTurkishChars(name);
  const cleanSurname = removeTurkishChars(surname);

  const firstInitial = cleanName ? cleanName.charAt(0).toUpperCase() : 'W';
  const lastInitial = cleanSurname ? cleanSurname.charAt(0).toUpperCase() : 'K';
  const randomDigits = crypto.randomInt(1000, 10000); // 4 basamaklı rastgele sayı

  return `${firstInitial}${lastInitial}${randomDigits}`;
};
const generateRandomPassword = () => {
  // 12 haneli rastgele harf ve sayı (karışabilecek 0/O, 1/I/L hariç).
  // Math.random tahmin edilebilir olduğu için kriptografik rastgelelik kullanıyoruz
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += alphabet[crypto.randomInt(alphabet.length)];
  }
  return password;
};
module.exports = { formatMeterNo, generateSubscriptionId, generateWorkerId, generateRandomPassword };