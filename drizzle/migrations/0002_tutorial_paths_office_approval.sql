-- Normalize legacy encoded storage links without changing external tutorial links.
CREATE OR REPLACE FUNCTION public.tutorial_object_path(value text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE raw text; bytes bytea:=''::bytea; i integer:=1; piece text;
BEGIN
 IF value IS NULL THEN RETURN NULL; END IF;
 IF position('/storage/v1/object/public/tutorials/' IN value)=0 THEN RETURN value; END IF;
 raw:=split_part(value,'/storage/v1/object/public/tutorials/',2);
 WHILE i<=length(raw) LOOP
  piece:=substr(raw,i,3);
  IF piece ~ '^%[0-9a-fA-F]{2}$' THEN bytes:=bytes||decode(substr(piece,2,2),'hex'); i:=i+3;
  ELSE bytes:=bytes||convert_to(substr(raw,i,1),'UTF8'); i:=i+1; END IF;
 END LOOP;
 RETURN convert_from(bytes,'UTF8');
EXCEPTION WHEN OTHERS THEN RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.tutorial_object_path(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.tutorial_object_path(text) TO authenticated,service_role;
UPDATE public.tutorials SET file_url=public.tutorial_object_path(file_url)
WHERE file_url LIKE '%/storage/v1/object/public/tutorials/%';
DROP POLICY "Authorized readers download tutorial files" ON storage.objects;
CREATE POLICY "Authorized readers download tutorial files" ON storage.objects FOR SELECT TO authenticated
USING(bucket_id='tutorials' AND (public.has_role(auth.uid(),'super_admin') OR EXISTS(
 SELECT 1 FROM public.tutorials t WHERE public.can_read_tutorial(t.id) AND t.file_url=storage.objects.name)));
-- Office approval is already restricted to super admins and represents an offline payment.
CREATE OR REPLACE FUNCTION public.finalize_order(_order_id uuid,_payment_id text DEFAULT NULL,_razorpay_order_id text DEFAULT NULL,_signature text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; i record;
BEGIN
 IF _payment_id IS NOT NULL THEN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Payment verification required'; END IF;
 ELSIF NOT public.has_role(auth.uid(),'super_admin') THEN RAISE EXCEPTION 'Administrator approval required'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
 IF _payment_id IS NOT NULL AND (o.razorpay_order_id IS DISTINCT FROM _razorpay_order_id OR _signature IS NULL) THEN RAISE EXCEPTION 'Payment does not match order'; END IF;
 IF o.stock_released_at IS NOT NULL THEN RETURN; END IF;
 IF o.status='rejected' OR NOT EXISTS(SELECT 1 FROM public.order_items WHERE order_id=o.id) THEN RAISE EXCEPTION 'Order cannot be approved'; END IF;
 FOR i IN SELECT * FROM public.order_items WHERE order_id=o.id LOOP
 IF i.quantity<=0 OR i.total_price<>round(i.unit_price*i.quantity,2) THEN RAISE EXCEPTION 'Invalid order items'; END IF;
 PERFORM public.increment_center_stock(o.center_id,i.stock_item_id,i.quantity);
 END LOOP;
 UPDATE public.orders SET status='approved',stock_released_at=now(),approved_by=auth.uid(),
 payment_status='paid',
 razorpay_payment_id=COALESCE(_payment_id,razorpay_payment_id),payment_id=COALESCE(_payment_id,payment_id),
 razorpay_signature=COALESCE(_signature,razorpay_signature) WHERE id=o.id;
END $$;
