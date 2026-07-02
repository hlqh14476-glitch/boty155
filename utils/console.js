import chalk from 'chalk';
import config from '../config.js';

// استخراج الألوان من الإعدادات مع قيم افتراضية للأمان
const colors = config?.colors || {
    success: '\x1b[32m',
    error: '\x1b[31m',
    info: '\x1b[36m',
    warn: '\x1b[33m',
    reset: '\x1b[0m'
};

const logger = {
    // تسجيل رسائل النجاح بزخرفة كيريتو
    success(message) {
        console.log(`${colors.success}✓ [ KIRITO-SUCCESS ] ${message}${colors.reset}`);
    },
    
    // تسجيل رسائل الخطأ
    error(message, error = '') {
        console.error(`${colors.error}✗ [ KIRITO-ERROR ] ${message}${error ? ': ' + error : ''}${colors.reset}`);
    },
    
    // تسجيل رسائل المعلومات التقنية
    info(message) {
        console.info(`${colors.info}ℹ [ KIRITO-INFO ] ${message}${colors.reset}`);
    },
    
    // تسجيل رسائل التحذير
    warn(message) {
        console.warn(`${colors.warn}⚠ [ KIRITO-WARN ] ${message}${colors.reset}`);
    }
};

// ✅ التصدير الافتراضي المطلوب لنظام ESM
export default logger;