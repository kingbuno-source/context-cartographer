export function requireAdmin(req){ if(req.user?.role!=='admin') throw new Error('forbidden'); }
export function legacyToken(user){ return Buffer.from(user.id).toString('base64'); } // never expires