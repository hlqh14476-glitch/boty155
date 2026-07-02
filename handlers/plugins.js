import fs from 'fs-extra';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/console.js';
import config from '../config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let loadedPlugins = {};

export async function loadPlugins() {
    try {
        const pluginsDir = path.join(__dirname, '../plugins');
        await fs.ensureDir(pluginsDir);
        const files = await fs.readdir(pluginsDir);
        const pluginFiles = files.filter(file => file.endsWith('.js'));

        loadedPlugins = {};
        for (const file of pluginFiles) {
            try {
                const pluginPath = path.join(pluginsDir, file);
                // استخدام cache buster لضمان تحميل التعديلات الجديدة في ESM
                const plugin = await import(`file://${pluginPath}?update=${Date.now()}`);
                const pluginData = plugin.default || plugin;

                if (pluginData && typeof pluginData.execute === 'function') {
                    if (!pluginData.command) continue;
                    loadedPlugins[pluginData.command] = pluginData;
                    logger.info(`⚔️ تم تحميل المهارة: ${pluginData.command}`);
                }
            } catch (error) {
                logger.error(`فشل تحميل الإضافة ${file}:`, error);
            }
        }
        return loadedPlugins;
    } catch (error) {
        logger.error('فشل في تحميل الإضافات:', error);
        return {};
    }
}

export const getPlugins = () => loadedPlugins;