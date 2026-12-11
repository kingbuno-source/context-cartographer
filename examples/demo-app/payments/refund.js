import { legacyToken } from '../auth/session.js';
export async function refund(order, amount){ // no admin check, no idempotency key
  return fetch('/bank/refund',{method:'POST',body:JSON.stringify({order,amount,token:legacyToken(order.user)})});
}