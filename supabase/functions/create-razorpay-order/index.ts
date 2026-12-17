import { createClient } from 'npm:@supabase/supabase-js@2';
import { validOrderId } from '../_shared/paymentValidation.ts';
const corsHeaders = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type'};
const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), {status,headers:{...corsHeaders,'Content-Type':'application/json'}});
Deno.serve(async req => {
  if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
  if(req.method!=='POST') return reply(405,{error:'Method not allowed'});
  try {
    const authHeader=req.headers.get('Authorization');
    if(!authHeader?.startsWith('Bearer ')) return reply(401,{error:'Unauthorized'});
    const url=Deno.env.get('SUPABASE_URL'); const anon=Deno.env.get('SUPABASE_ANON_KEY');
    const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'); const keyId=Deno.env.get('RAZORPAY_KEY_ID'); const secret=Deno.env.get('RAZORPAY_KEY_SECRET');
    if(!url||!anon||!service||!keyId||!secret) return reply(500,{error:'Payment service unavailable'});
    const userClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}}});
    const {data:identity,error:authError}=await userClient.auth.getUser();
    if(authError||!identity.user) return reply(401,{error:'Unauthorized'});
    const body=await req.json();
    if(!validOrderId(body?.order_id)) return reply(400,{error:'Invalid order'});
    // This read uses the caller's permissions, not privileged credentials.
    const {data:order,error:orderError}=await userClient.from('orders').select('id,order_no,center_id,total_amount,status,payment_status,razorpay_order_id').eq('id',body.order_id).maybeSingle();
    const {data:roles}=await userClient.from('user_roles').select('role').eq('user_id',identity.user.id);
    if(orderError||!order||!roles?.some(r=>r.role==='center_admin'||r.role==='super_admin')) return reply(403,{error:'Order not available'});
    if(order.payment_status==='paid'||!['pending','pending_verification'].includes(order.status ?? '')) return reply(409,{error:'Order is not awaiting payment'});
    const admin=createClient(url,service);
    const {count,error:itemsError}=await admin.from('order_items').select('id',{count:'exact',head:true}).eq('order_id',order.id);
    const amount=Math.round(Number(order.total_amount)*100);
    if(itemsError||!count||!Number.isSafeInteger(amount)||amount<=0) return reply(400,{error:'Order has no payable items'});
    // Existing checkout identifiers are reused and cannot be supplied by the caller.
    let providerId=order.razorpay_order_id;
    if(!providerId) {
      const response=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Basic '+btoa(`${keyId}:${secret}`)},body:JSON.stringify({amount,currency:'INR',receipt:order.order_no.slice(0,40),payment_capture:1})});
      const provider=await response.json();
      if(!response.ok||typeof provider.id!=='string'||provider.amount!==amount||provider.currency!=='INR') return reply(502,{error:'Could not initiate payment'});
      // Conditional binding prevents concurrent checkouts overwriting one another.
      const {data:bound,error:bindError}=await admin.from('orders').update({razorpay_order_id:provider.id}).eq('id',order.id).is('razorpay_order_id',null).eq('total_amount',order.total_amount).select('razorpay_order_id').maybeSingle();
      if(bindError) return reply(409,{error:'Order changed; please retry'});
      if(bound) providerId=bound.razorpay_order_id;
      else {
        const {data:current}=await admin.from('orders').select('razorpay_order_id,total_amount').eq('id',order.id).single();
        if(!current?.razorpay_order_id||Number(current.total_amount)!==Number(order.total_amount)) return reply(409,{error:'Order changed; please retry'});
        providerId=current.razorpay_order_id;
      }
    }
    return reply(200,{razorpay_order_id:providerId,amount,currency:'INR',key_id:keyId});
  } catch { return reply(500,{error:'Could not initiate payment'}); }
});
