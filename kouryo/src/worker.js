import { Desk } from './desk.js';
import { handle } from './gate.js';
import page from './page.html';
export { Desk };
export default { fetch: (req, env) => handle(req, env, page) };
