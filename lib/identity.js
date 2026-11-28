/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（Rett 综合征 · 小蕾宝 RettPal · R3 #72）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（rett-main）。
 * `API_PREFIX` 必须为包名 slug（rett-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'rett-main'
export const PACKAGE_NAME = '@xyb-community/rett-workbench'
export const API_PREFIX = 'rett'
export const HOME_DIR = 'rett'
export const DB_FILE = 'rett_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7872
