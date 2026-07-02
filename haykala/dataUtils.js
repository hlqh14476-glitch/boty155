import fs from 'fs';
import { join } from 'path';
import crypto from 'crypto';

/**
 * KIRITO DATA UTILS - ESM VERSION
 * نظام معالجة وتشفير البيانات الحساسة
 */

const filePath = join(process.cwd(), 'data', '3dd.json');
// مفتاح التشفير الخاص بنظام كيريتو
const secret = crypto.createHash('sha256').update('DJN').digest(); 
const iv = Buffer.alloc(16, 0); 

/**
 * تشفير المعرفات لحماية البيانات
 */
function encrypt(data) {
  const cipher = crypto.createCipheriv('aes-256-ctr', secret, iv);
  return Buffer.concat([cipher.update(data.toString()), cipher.final()]).toString('hex');
}

/**
 * فك تشفير البيانات عند الاستدعاء
 */
function decrypt(encrypted) {
  try {
    const decipher = crypto.createDecipheriv('aes-256-ctr', secret, iv);
    return parseInt(Buffer.concat([
      decipher.update(Buffer.from(encrypted, 'hex')),
      decipher.final()
    ]).toString(), 10);
  } catch (e) {
    return 0;
  }
}

/**
 * جلب قائمة المطرودين الفريدة
 */
export function getUniqueKicked() {
  if (!fs.existsSync(filePath)) return new Set();

  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(raw);
    const decryptedIds = Object.keys(json).map(decrypt);
    return new Set(decryptedIds);
  } catch (error) {
    console.error('❌ [KIRITO-DATA] فشل في قراءة ملف البيانات:', error.message);
    return new Set();
  }
}

/**
 * إضافة معرفات جديدة لقائمة الطرد وتشفيرها
 */
export function addKicked(ids) {
  const uniqueIds = getUniqueKicked();
  let changed = false;

  ids.forEach(id => {
    if (!uniqueIds.has(id)) {
      uniqueIds.add(id);
      changed = true;
    }
  });

  if (changed) {
    const obj = {};
    [...uniqueIds].forEach(id => {
      obj[encrypt(id)] = true;
    });

    try {
      if (!fs.existsSync(join(process.cwd(), 'data'))) {
        fs.mkdirSync(join(process.cwd(), 'data'));
      }
      fs.writeFileSync(filePath, JSON.stringify(obj));
      console.log('✅ [KIRITO-DATA] تم تحديث قاعدة بيانات المحظورين.');
    } catch (error) {
      console.error('❌ [KIRITO-DATA] فشل في حفظ البيانات:', error.message);
    }
  }

  return [...uniqueIds].length;
}