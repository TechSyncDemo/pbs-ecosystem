import { createClient } from 'npm:@supabase/supabase-js@2';
import { paymentMatchesOrder, validOrderId } from '../_shared/paymentValidation.ts';
const corsHeaders={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type'};
const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
async function hmac(secret:string,message:string) {
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(message));
 return Array.from(new Uint8Array(signature)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST') return reply(405,{error:'Method not allowed'});
 try {
  const authHeader=req.headers.get('Authorization');
  if(!authHeader?.startsWith('Bearer ')) return reply(401,{error:'Unauthorized'});
  const url=Deno.env.get('SUPABASE_URL'); const anon=Deno.env.get('SUPABASE_ANON_KEY'); const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const secret=Deno.env.get('RAZORPAY_KEY_SECRET'); const keyId=Deno.env.get('RAZORPAY_KEY_ID');
  if(!url||!anon||!service||!secret||!keyId) return reply(500,{error:'Payment service unavailable'});
  const userClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}}});
  const {data:identity,error:authError}=await userClient.auth.getUser();
  if(authError||!identity.user) return reply(401,{error:'Unauthorized'});
  const {order_id,razorpay_order_id,razorpay_payment_id,razorpay_signature}=await req.json();
  if(!validOrderId(order_id)||typeof razorpay_order_id!=='string'||!/^order_[A-Za-z0-9]+$/.test(razorpay_order_id)
   ||typeof razorpay_payment_id!=='string'||!/^pay_[A-Za-z0-9]+$/.test(razorpay_payment_id)
   ||typeof razorpay_signature!=='string'||! /^[a-f0-9]{64}$/i.test(razorpay_signature)) return reply(400,{error:'Invalid payment details'});
  const {data:order,error:orderError}=await userClient.from('orders').select('id,center_id,total_amount,status,payment_status,razorpay_order_id,razorpay_payment_id').eq('id',order_id).maybeSingle();
  const {data:roles}=await userClient.from('user_roles').select('role').eq('user_id',identity.user.id);
  if(orderError||!order||!roles?.some(r=>r.role==='center_admin'||r.role==='super_admin')) return reply(403,{error:'Order not available'});
  if(order.razorpay_order_id!==razorpay_order_id) return reply(400,{error:'Payment does not match order'});
  const expected=await hmac(secret,`${order.razorpay_order_id}|${razorpay_payment_id}`);
  if(expected!==razorpay_signature) return reply(400,{error:'Invalid payment signature'});
  if(order.payment_status==='paid') {
   if(order.razorpay_payment_id!==razorpay_payment_id) return reply(409,{error:'Order already paid with another payment'});
   return reply(200,{success:true,already_paid:true});
  }
  const response=await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,{headers:{Authorization:'Basic '+btoa(`${keyId}:${secret}`)}});
  if(!response.ok) return reply(502,{error:'Could not confirm payment'});
  const payment=await response.json();
  if(!paymentMatchesOrder(payment,order.razorpay_order_id,Number(order.total_amount))) return reply(400,{error:'Payment amount or status does not match order'});
  const admin=createClient(url,service);
  const {error}=await admin.rpc('finalize_order',{_order_id:order.id,_payment_id:razorpay_payment_id,_razorpay_order_id:order.razorpay_order_id,_signature:razorpay_signature});
  if(error) return reply(409,{error:'Order could not be finalized; please retry verification'});
  return reply(200,{success:true});
 } catch { return reply(500,{error:'Payment verification failed'}); }
});
