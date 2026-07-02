import { fork } from 'child_process';
import path from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import logger from './utils/console.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🎨 لوحة ألوان كيريتو النيونية
const kViolet = chalk.hex('#9B30FF'); 
const kBlue = chalk.hex('#00CCFF').bold;
const kSilver = chalk.hex('#E0E0E0');

const maxRetries = 3;
const retryDelay = 5000;

let isRunning = false;
let retryCount = 0;

// ⚔️ واجهة الدخول لنظام Kirito-OS - Astra Gear
function showFancyHeader() {
    console.clear();
    console.log(kViolet('╔════════════════════════════════════════════════════════════════════════╗'));
    console.log(kViolet('║') + kBlue('         ⚔️  KIRITO-OS  ┃  POWERED BY ASTRA GEAR  ⚔️              ') + kViolet('║'));
    console.log(kViolet('║') + kSilver('       The Ultimate Neural Interface for Elite Monitoring.              ') + kViolet('║'));
    console.log(kViolet('╠════════════════════════ 🛡️  SYSTEM INITIATION  🛡️ ══════════════════════╣'));
    console.log(kViolet('║') + chalk.hex('#DA70D6').bold('        🚀 Link Start: Connecting to Visual Cortex...                   ') + kViolet('║'));
    console.log(kViolet('╚════════════════════════════════════════════════════════════════════════╝\n'));
}

function handleConnection(retry = 0) {
    const connectionFolder = path.join(process.cwd(), 'ملف_الاتصال');

    if (!fs.existsSync(connectionFolder)) {
        logger.warn('📁 [ KIRITO ] Missing connection folder... Proceeding with caution.');
    }

    if (isRunning) return;
    isRunning = true;

    showFancyHeader();

    // تشغيل ملف main.js كعملية فرعية محمية
    const child = fork(path.join(__dirname, 'main.js'), [], {
        stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
        env: {
            ...process.env,
            CONNECTION_FOLDER: connectionFolder
        }
    });

    child.on('message', (data) => {
        if (data === 'ready') {
            retryCount = 0;
            logger.success('✅ [ LINK START ] Anastasia system is fully operational!');
        } else if (data === 'reset') {
            logger.warn('🔄 [ SYSTEM ] Reboot request received from Bot core...');
            child.kill();
            setTimeout(() => handleConnection(0), 2000);
        } else if (data === 'uptime') {
            child.send(process.uptime());
        }
    });

    child.on('exit', async (code) => {
        isRunning = false;

        if (code === 0) {
            logger.info('👋 [ KIRITO ] System closed smoothly.');
            return;
        }

        if (code === 429) {
            logger.warn('⏳ [ ALERT ] Rate limit exceeded. Cooling down visual cortex (10s)...');
            await delay(10000);
            return handleConnection(retry);
        }

        if (retry < maxRetries) {
            retry++;
            logger.warn(`⚠️ [ RECOVERY ] Retry ${retry}/${maxRetries} in ${retryDelay / 1000}s...`);
            await delay(retryDelay);
            handleConnection(retry);
        } else {
            logger.error('❌ [ CRITICAL ] System failure: Maximum retries exceeded.');
            process.exit(1);
        }
    });

    child.on('error', (err) => {
        isRunning = false;
        logger.error(`❌ [ NEURAL ERROR ] Process failure: ${err}`);
        if (retry < maxRetries) {
            retry++;
            setTimeout(() => handleConnection(retry), retryDelay);
        }
    });

    // مهلة زمنية للتأكد من استجابة المحرك
    setTimeout(() => {
        if (!child.connected && isRunning) {
            logger.error('❌ [ TIMEOUT ] Bot failed to respond within 10 seconds.');
            child.kill();
            handleConnection(retry + 1);
        }
    }, 15000);
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// معالجة الانقطاعات المفاجئة
process.on('SIGINT', () => {
    logger.info('\n👋 [ KIRITO ] Link Terminated. Logging out...');
    process.exit();
});

process.on('uncaughtException', (err) => {
    if (['ECONNRESET', 'rate-overlimit'].includes(err.code)) {
        logger.warn('⚠️ [ KIRITO ] Suppressed known network glitch.');
        return;
    }
    logger.error('❌ [ FATAL ] Unexpected error:', err);
});

logger.info(kViolet('📦 Loading Kirito Shield Watcher...'));
handleConnection();