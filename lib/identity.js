/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（结节性硬化症 TSC · 小结硬宝 TscPal · Issue #195）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（tsc-main）。
 * `API_PREFIX` 必须为包名 slug（tsc-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'tsc-main'
export const PACKAGE_NAME = '@xyb-community/tsc-workbench'
export const API_PREFIX = 'tsc'
export const HOME_DIR = 'tsc'
export const DB_FILE = 'tsc_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7895
