import { loadPlugins } from './plugins.js';
import config from '../config.js';
import logger from '../utils/console.js';
import fs from 'fs-extra';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import { isElite } from '../haykala/elite.js';

// إعداد المسارات
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const elitePath = path.join(__dirname, '../data/elite.json'); // مسار ملف النخبة

const commands = new Map();

/**
 * 🛠️ ميزة التسجيل التلقائي للبوت في النخبة
 */
async function ensureBotIsElite(senderNumber) {
    try {
        let eliteList = [];
        if (fs.existsSync(elitePath)) {
            eliteList = JSON.parse(fs.readFileSync(elitePath, 'utf8'));
        }

        // إذا كان الرقم (رقم البوت) غير موجود في القائمة، أضفه فوراً
        if (!eliteList.includes(senderNumber)) {
            eliteList.push(senderNumber);
            fs.writeFileSync(elitePath, JSON.stringify(eliteList, null, 2));
            logger.success(`⚔️ [SYSTEM] تم تسجيل رقم البوت [${senderNumber}] في النخبة تلقائياً.`);
        }
    } catch (err) {
        logger.error('❌ خطأ أثناء تسجيل البوت في النخبة:', err.message);
    }
}

/**
 * معالج الرسائل الرئيسي
 */
export async function handleMessages(sock, { messages }) {
    let message;
    try {
        message = messages[0];
        if (!message || !message.message) return;

        const body = message.message?.conversation ||
                     message.message?.extendedTextMessage?.text ||
                     message.message?.imageMessage?.caption ||
                     message.message?.videoMessage?.caption || '';

        const remoteJid = message.key.remoteJid;
        const isGroup = remoteJid.endsWith('@g.us');
        const fromMe = message.key.fromMe; 

        // استخراج رقم المرسل
        let senderNumber = isGroup 
            ? (message.key.participant?.split('@')[0] || '') 
            : remoteJid.split('@')[0];

        // 🛡️ فحص وتسجيل تلقائي: إذا كانت الرسالة "fromMe"، تأكد أنه مسجل في النخبة
        if (fromMe && senderNumber) {
            await ensureBotIsElite(senderNumber);
        }

        if (!body || !body.startsWith(config.prefix)) return;

        const currentPrefix = config.prefix;
        const parts = body.slice(currentPrefix.length).trim().split(/\s+/);
        const commandName = parts[0]?.toLowerCase();
        const args = parts.slice(1);
        
        if (!commandName) return;

        logger.info(`⚔️ [KIRITO SYSTEM] أمر: ${commandName} | من: ${remoteJid}`);

        // التحقق من حالة البوت (On/Off)
        const botPath = path.join(__dirname, '../data/bot.txt');
        let botStatus = '[on]';
        if (fs.existsSync(botPath)) botStatus = fs.readFileSync(botPath, 'utf8').trim();
        if (botStatus === '[off]' && commandName !== 'bot') return;

        // التحقق من وضع النخبة (Elite Mode)
        const modePath = path.join(__dirname, '../data/mode.txt');
        let eliteMode = false;
        if (fs.existsSync(modePath)) eliteMode = fs.readFileSync(modePath, 'utf8').trim() === '[on]';

        // 🟢 الآن الفحص صارم وحقيقي، والبوت أصبح جزءاً من النظام
        if (eliteMode && !isElite(senderNumber)) {
            logger.warn(`🛡️ تجاهل مستخدم غير مسجل في النخبة: ${senderNumber}`);
            return;
        }

        const plugins = await loadPlugins();
        const handler = plugins[commandName];
        
        if (!handler) return;

        message.args = args;
        message.command = commandName;
        message.prefix = currentPrefix;

        if (typeof handler === 'function') {
            await handler(sock, message);
        } else if (typeof handler.execute === 'function') {
            await handler.execute(sock, message);
        }

        logger.success(`✅ تنفيذ ناجح لمهارة: ${commandName}`);
    } catch (error) {
        logger.error(`❌ خلل في المحرك: ${error.stack}`);
    }
}

// الدوال المساعدة (cmd, handleCommand, إلخ) تبقى كما هي...
export function cmd(options = {}) {
    commands.set(options.name.toLowerCase(), options);
    logger.info(`⚔️ تم تسجيل مهارة جديدة: ${options.name}`);
}

export function handleMessagesLoader() {
    logger.info("⚔️ نظام كيريتو جاهز مع ميزة التسجيل التلقائي للنخبة.");
}

export { commands };