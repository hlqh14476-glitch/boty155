// Kirito System Configuration - Astra Gear Elite Edition
let currentPrefix = '.';

const config = {
    botName: 'Kirito',
    version: '2.5.0',
    
    // 🛡️ المالك الرئيسي (Executive Director)
    owner: '9647865977814', 
    
    // ⚔️ قائمة النخبة (Access Control List)
    // تأكد من عدم وجود مسافات أو رموز زائدة
    owners: ['9647865977814'], 

    defaultPrefix: '.',
    
    // إدارة البريفكس بشكل ديناميكي
    get prefix() {
        return currentPrefix;
    },
    set prefix(newPrefix) {
        if (newPrefix && typeof newPrefix === 'string') {
            currentPrefix = newPrefix;
        }
    },

    allowedGroups: [],

    // رسائل النظام المحدثة بهوية Astra Gear
    messages: {
        error: '❌ [SYSTEM-ERROR] حدث خلل في مهارة كيريتو.',
        noPermission: '🚫 [ACCESS-DENIED] وصول مرفوض. يتطلب تصريح من الإدارة التنفيذية لـ Astra Gear.',
        groupOnly: '❗ [TACTICAL-ERROR] هذا الأمر متاح فقط داخل المجموعات.',
        ownerOnly: '⚡ [ELITE-ONLY] هذا الأمر متاح فقط لنخبة كيريتو.',
        notAllowedGroup: '🚫 [RESTRICTED] نظام كيريتو غير مفعل في هذا القطاع.'
    },

    // ألوان الكونسول (Visual Identity)
    colors: {
        success: '\x1b[32m',
        error: '\x1b[31m',
        info: '\x1b[36m',
        warn: '\x1b[33m',
        reset: '\x1b[0m'
    }
};

export default config;