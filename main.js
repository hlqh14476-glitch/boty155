import * as baileys from '@whiskeysockets/baileys';
import fs from 'fs-extra';
import pino from 'pino';
import path, { dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import chalk from 'chalk';
import readline from 'readline';
import logger from './utils/console.js';

const { 
    default: makeWASocket, 
    useMultiFileAuthState, 
    fetchLatestBaileysVersion, 
    DisconnectReason,
    Browsers,
    makeCacheableSignalKeyStore // إضافة لتحسين أداء ملف الاتصال
} = baileys;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const kBlue = chalk.hex('#00CCFF').bold;
const kSilver = chalk.hex('#E0E0E0');

const question = text => new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(text, answer => { rl.close(); resolve(answer); });
});

const kiritoAscii = [
    kBlue('      __  ___  ____  ____  ____  ____  ____  '),
    kBlue('     /  |/  / /  / / __ \\/  / /_  / / __ \\ '),
    kBlue('    / /|_/ /  / /  / /_/ / / /    / / / / / / '),
    kBlue('   / /  / / _/ /  / _, _/_/ /    / / / /_/ /  '),
    kBlue('  /_/  /_/ /___/ /_/ |_|/___/    /_/  \\____/   '),
    kSilver('  ═══════════════════════════════════════════'),
    kSilver('  [') + kBlue(' ⚔️  KIRITO NEURAL INTERFACE ONLINE  ⚔️ ') + kSilver(']')
];

async function startBot() {
    try {
        console.clear();
        kiritoAscii.forEach(line => console.log(line));
        console.log(kBlue('\n[ SYSTEM ] ') + kSilver('Initializing Kirito Stealth Core v2.3...'));
        const sessionDir = path.resolve(__dirname, 'session');
        await fs.ensureDir(sessionDir);


        const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
        const { version } = await fetchLatestBaileysVersion();

        const sock = makeWASocket({
            version,
            // استخدام مخزن مفاتيح قابل للتخزين المؤقت لمنع تعليق ملفات creds
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
            },
            printQRInTerminal: false,
            logger: pino({ level: 'silent' }),
            
            // الهوية المستقرة حالياً لربط الكود
            browser: Browsers.macOS('Chrome'), 
            
            markOnlineOnConnect: true,
            syncFullHistory: false,
            fireInitQueries: true,
            connectTimeoutMs: 120000, 
            defaultQueryTimeoutMs: 0,
            msgRetryCounterCache: new Map(),
            getMessage: async (key) => { return { conversation: 'Astra Gear Neural Link' } }
        });

        if (!sock.authState.creds.registered) {
            console.log(kBlue('\n[ CONNECTION ] ') + kSilver('Stabilizing stealth link...'));
            
            setTimeout(async () => {
                console.log(kBlue('\n[ SETUP ] ') + kSilver('Enter phone number (e.g. 964...):'));
                let inputNumber = await question(kBlue(' ⚔️  Number : '));
                
                let phoneNumber = inputNumber.replace(/[^0-9]/g, '');
                if (phoneNumber.startsWith('00')) phoneNumber = phoneNumber.substr(2);
                
                if (!phoneNumber || phoneNumber.length < 10) { 
                    console.log(chalk.red('Invalid Number. Must include country code.'));
                    process.exit(1); 
                }

                try {
                    console.log(kSilver(`\n[ SYSTEM ] Sending secure request for: ${phoneNumber}`));
                    // تأخير بسيط قبل الطلب لضمان جاهزية السوكيت
                    await new Promise(res => setTimeout(res, 2000));
                    let code = await sock.requestPairingCode(phoneNumber);
                    code = code?.match(/.{1,4}/g)?.join('-') || code;
                    
                    console.log(kSilver('\n┌──────────────────────────────────────┐'));
                    console.log(kSilver('│ ') + kBlue('PAIRING CODE: ') + chalk.white.bold(code) + kSilver('      │'));
                    console.log(kSilver('└──────────────────────────────────────┘\n'));
                } catch (err) { 
                    console.log(chalk.red('\n❌ فشل الطلب: واتساب يرفض العملية حالياً.'));
                    process.exit(1); 
                }
            }, 8000); 
        }

        sock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect } = update;
            if (connection === 'open') {
                logger.success(`Link Established! ID: ${sock.user.id.split(':')[0]}`);
                await sock.sendMessage(sock.user.id, { text: '⚔️ Kirito Stealth Core: Neural Link Stabilized.' });
            }
            if (connection === 'close') {
                const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
                if (shouldReconnect) {
                    setTimeout(startBot, 5000);
                } else {console.log(chalk.red('\n[!] Logged out. Deleting "session"...'));
                 await fs.remove(sessionDir);
                 process.exit(1);
                }
            }
        });

        sock.ev.on('creds.update', saveCreds);

        sock.ev.on('messages.upsert', async (m) => {
            try {
                // استخدام مسار URL متوافق مع ويندوز لتحديث الهاندلر
                const handlerPath = path.resolve('./handlers/handler.js');
                const modulePath = pathToFileURL(handlerPath).href;
                const { handleMessages } = await import(`${modulePath}?v=${Date.now()}`);
                await handleMessages(sock, m);
            } catch (err) {
                // صمت الخطأ لضمان استقرار النواة
            }
        });

    } catch (err) {
        logger.error('KIRITO STEALTH CRITICAL: ' + err.message);
        setTimeout(startBot, 5000);
    }
}

startBot();