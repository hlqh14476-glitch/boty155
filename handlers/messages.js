import config from '../config.js';
import logger from '../utils/console.js';
import { loadPlugins } from './plugins.js';
import crypto from 'crypto';

/**
 * نظام معالجة رسائل كيريتو المحدث (ESM)
 * [KIRITO NEURAL INTERFACE]
 */
export async function handleMessages(sock, { messages }) {
    if (!messages || !messages[0]) return;
    
    const msg = messages[0];
    
    try {
        const messageText = msg.message?.conversation ||
                            msg.message?.extendedTextMessage?.text ||
                            msg.message?.imageMessage?.caption ||
                            msg.message?.videoMessage?.caption || '';

        // استخراج خصائص الرسالة
        msg.isGroup = msg.key.remoteJid.endsWith('@g.us');
        msg.sender = msg.key.participant || msg.key.remoteJid;
        msg.chat = msg.key.remoteJid;
        
        // دالة الرد السريع المدمجة
        msg.reply = async (text) => {
            try {
                await sock.sendMessage(msg.chat, { text }, { quoted: msg });
            } catch (error) {
                logger.error('❌ خطأ في إرسال رد كيريتو:', error);
            }
        };

        // التحقق من البريفكس (Prefix)
        if (!messageText.startsWith(config.prefix)) return;

        const args = messageText.slice(config.prefix.length).trim().split(/\s+/);
        const command = args.shift()?.toLowerCase();
        
        // تحميل المهارات (Plugins) بنظام ESM
        const plugins = await loadPlugins();
        const plugin = plugins[command];

        if (plugin) {
            logger.info(`⚔️ [KIRITO] تنفيذ مهارة: ${command} بواسطة ${msg.sender}`);
            try {
                await plugin.execute(sock, msg, args);
            } catch (error) {
                logger.error(`❌ خطأ في مهارة ${command}:`, error);
                await sock.sendMessage(msg.chat, { 
                    text: config.messages.error 
                }, { quoted: msg });
            }
        } else {
            logger.warn(`⚠️ مهارة مجهولة في نظام كيريتو: ${command}`);
        }

    } catch (error) {
        logger.error('❌ خلل في واجهة معالجة كيريتو:', error);
        try {
            await sock.sendMessage(msg.key.remoteJid, {
                text: config.messages.error
            });
        } catch (sendError) {
            logger.error('❌ فشل إرسال تقرير الخطأ:', sendError);
        }
    }
}