-- Scope: selected security findings only. Preserve public verification and recovery workflows pending review.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT (_user_id = auth.uid() OR auth.role() = 'service_role') AND EXISTS
 (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.get_user_center_id(_user_id uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT center_id FROM public.profiles WHERE id = _user_id
 AND (_user_id = auth.uid() OR auth.role() = 'service_role')
$$;
-- Helper-dependent policies are authenticated-only; signed-out calls never need these helpers.
ALTER POLICY "Super admins can manage settings" ON public.app_settings TO authenticated;
ALTER POLICY "Super admins can manage authorizations" ON public.authorizations TO authenticated;
ALTER POLICY "Center admins can view own authorizations" ON public.center_courses TO authenticated;
ALTER POLICY "Super admins can manage all authorizations" ON public.center_courses TO authenticated;
ALTER POLICY "Center admins can manage own stock" ON public.center_stock TO authenticated;
ALTER POLICY "Super admins can manage all center stock" ON public.center_stock TO authenticated;
ALTER POLICY "Center admins can update own center" ON public.centers TO authenticated;
ALTER POLICY "Center admins can view own center" ON public.centers TO authenticated;
ALTER POLICY "Super admins can manage centers" ON public.centers TO authenticated;
ALTER POLICY "Super admins can manage coordinators" ON public.coordinators TO authenticated;
ALTER POLICY "Super admins can view coordinators" ON public.coordinators TO authenticated;
ALTER POLICY "Centers insert own redemptions" ON public.coupon_redemptions TO authenticated;
ALTER POLICY "Centers view own redemptions" ON public.coupon_redemptions TO authenticated;
ALTER POLICY "Super admins manage redemptions" ON public.coupon_redemptions TO authenticated;
ALTER POLICY "Center admins and super admins view active coupons" ON public.coupons TO authenticated;
ALTER POLICY "Super admins manage coupons" ON public.coupons TO authenticated;
ALTER POLICY "Super admins can manage course topics" ON public.course_topics TO authenticated;
ALTER POLICY "Super admins can manage courses" ON public.courses TO authenticated;
ALTER POLICY "Center admins can manage own enquiries" ON public.enquiries TO authenticated;
ALTER POLICY "Super admins can view all enquiries" ON public.enquiries TO authenticated;
ALTER POLICY "Center admins view own exam history" ON public.exam_history TO authenticated;
ALTER POLICY "Super admins manage exam history" ON public.exam_history TO authenticated;
ALTER POLICY "Center admins can manage own order items" ON public.order_items TO authenticated;
ALTER POLICY "Super admins can manage all order items" ON public.order_items TO authenticated;
ALTER POLICY "Center admins can manage own orders" ON public.orders TO authenticated;
ALTER POLICY "Super admins can manage all orders" ON public.orders TO authenticated;
ALTER POLICY "Super admins can manage all profiles" ON public.profiles TO authenticated;
ALTER POLICY "Super admins can view all profiles" ON public.profiles TO authenticated;
ALTER POLICY "Super admins can manage stock items" ON public.stock_items TO authenticated;
ALTER POLICY "Center admins can edit practical marks until declared" ON public.student_results TO authenticated;
ALTER POLICY "Center admins can insert own student results" ON public.student_results TO authenticated;
ALTER POLICY "Center admins can view own student results" ON public.student_results TO authenticated;
ALTER POLICY "Super admins can manage all results" ON public.student_results TO authenticated;
ALTER POLICY "Center admins delete own students" ON public.students TO authenticated;
ALTER POLICY "Center admins insert own students" ON public.students TO authenticated;
ALTER POLICY "Center admins update own unlocked students" ON public.students TO authenticated;
ALTER POLICY "Center admins view own students" ON public.students TO authenticated;
ALTER POLICY "Super admins can view all students" ON public.students TO authenticated;
ALTER POLICY "Center admins can create replies on own tickets" ON public.support_ticket_replies TO authenticated;
ALTER POLICY "Center admins can view own ticket replies" ON public.support_ticket_replies TO authenticated;
ALTER POLICY "Super admins can manage all replies" ON public.support_ticket_replies TO authenticated;
ALTER POLICY "Center admins can manage own tickets" ON public.support_tickets TO authenticated;
ALTER POLICY "Super admins can manage all tickets" ON public.support_tickets TO authenticated;
ALTER POLICY "Super admins can manage tutorial authorizations" ON public.tutorial_authorizations TO authenticated;
ALTER POLICY "Super admins can manage tutorials" ON public.tutorials TO authenticated;
ALTER POLICY "Super admins can manage all roles" ON public.user_roles TO authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role), public.get_user_center_id(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role), public.get_user_center_id(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.guard_profile_membership()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF current_user NOT IN ('postgres','service_role') AND auth.role() IS DISTINCT FROM 'service_role'
 AND NOT public.has_role(auth.uid(),'super_admin')
 AND (NEW.id IS DISTINCT FROM OLD.id OR NEW.center_id IS DISTINCT FROM OLD.center_id OR NEW.email IS DISTINCT FROM OLD.email) THEN
 RAISE EXCEPTION 'Only an administrator can change account membership'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_profile_membership BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.guard_profile_membership();

CREATE OR REPLACE FUNCTION public.guard_center_protected_fields()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.role() = 'service_role' OR public.has_role(auth.uid(),'super_admin') THEN RETURN NEW; END IF;
 IF NEW.name IS DISTINCT FROM OLD.name OR NEW.email IS DISTINCT FROM OLD.email
 OR NEW.code IS DISTINCT FROM OLD.code OR NEW.status IS DISTINCT FROM OLD.status
 OR NEW.coordinator_id IS DISTINCT FROM OLD.coordinator_id
 OR (pg_trigger_depth() = 1 AND (NEW.loyalty_points IS DISTINCT FROM OLD.loyalty_points
 OR NEW.loyalty_reset_at IS DISTINCT FROM OLD.loyalty_reset_at)) THEN
 RAISE EXCEPTION 'Not authorized to change protected center fields'; END IF;
 RETURN NEW;
END $$;

DROP POLICY "Center admins can manage own stock" ON public.center_stock;
CREATE POLICY "Centers read own stock" ON public.center_stock FOR SELECT TO authenticated
 USING (center_id = (SELECT public.get_user_center_id(auth.uid())));
CREATE OR REPLACE FUNCTION public.increment_center_stock(p_center_id uuid,p_stock_item_id uuid,p_quantity integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND NOT public.has_role(auth.uid(),'super_admin') THEN
 RAISE EXCEPTION 'Only administrators can release stock'; END IF;
 IF p_quantity IS NULL OR p_quantity <= 0 THEN RAISE EXCEPTION 'Quantity must be positive'; END IF;
 INSERT INTO public.center_stock(center_id,stock_item_id,quantity,last_updated)
 VALUES(p_center_id,p_stock_item_id,p_quantity,now()) ON CONFLICT(center_id,stock_item_id)
 DO UPDATE SET quantity = center_stock.quantity + p_quantity,last_updated = now();
END $$;
REVOKE EXECUTE ON FUNCTION public.increment_center_stock(uuid,uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.increment_center_stock(uuid,uuid,integer) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.decrement_stock(p_center_id uuid,p_course_id uuid,p_quantity integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND NOT public.has_role(auth.uid(),'super_admin') THEN
 RAISE EXCEPTION 'Stock consumption is performed with admissions'; END IF;
 IF p_quantity IS NULL OR p_quantity <= 0 THEN RAISE EXCEPTION 'Quantity must be positive'; END IF;
 UPDATE public.center_stock cs SET quantity=quantity-p_quantity,last_updated=now()
 FROM public.stock_items si WHERE cs.stock_item_id=si.id AND si.course_id=p_course_id
 AND cs.center_id=p_center_id AND cs.quantity>=p_quantity;
 IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient stock'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.decrement_stock(uuid,uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.decrement_stock(uuid,uuid,integer) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.consume_admission_stock()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND
 (auth.uid() IS NULL OR NEW.center_id IS DISTINCT FROM public.get_user_center_id(auth.uid())
 OR NOT public.has_role(auth.uid(),'center_admin')) THEN RAISE EXCEPTION 'Not authorized to admit students'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.center_courses WHERE center_id=NEW.center_id AND course_id=NEW.course_id
 AND status='active' AND (valid_from IS NULL OR valid_from<=CURRENT_DATE)
 AND (valid_until IS NULL OR valid_until>=CURRENT_DATE)) THEN RAISE EXCEPTION 'Course is not authorized for this center'; END IF;
 UPDATE public.center_stock cs SET quantity=quantity-1,last_updated=now()
 FROM public.stock_items si WHERE cs.stock_item_id=si.id AND si.course_id=NEW.course_id
 AND cs.center_id=NEW.center_id AND cs.quantity>0;
 IF NOT FOUND THEN RAISE EXCEPTION 'No course kits available for admission'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER consume_admission_stock BEFORE INSERT ON public.students FOR EACH ROW EXECUTE FUNCTION public.consume_admission_stock();
-- Only administrators or the exam integration may originate result rows. Centers submit practical marks through the checked function.
DROP POLICY "Center admins can insert own student results" ON public.student_results;
DROP POLICY "Center admins can edit practical marks until declared" ON public.student_results;

DROP POLICY "Authenticated users can view settings" ON public.app_settings;

CREATE OR REPLACE FUNCTION public.can_read_tutorial(_tutorial_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT public.has_role(auth.uid(),'super_admin') OR EXISTS(
 SELECT 1 FROM public.tutorial_authorizations ta
 JOIN public.courses c ON c.authorization_id=ta.authorization_id
 JOIN public.center_courses cc ON cc.course_id=c.id
 WHERE ta.tutorial_id=_tutorial_id AND cc.center_id=public.get_user_center_id(auth.uid())
 AND cc.status='active' AND (cc.valid_from IS NULL OR cc.valid_from<=CURRENT_DATE)
 AND (cc.valid_until IS NULL OR cc.valid_until>=CURRENT_DATE))
$$;
REVOKE EXECUTE ON FUNCTION public.can_read_tutorial(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.can_read_tutorial(uuid) TO authenticated,service_role;
DROP POLICY "Authenticated users can view tutorials" ON public.tutorials;
CREATE POLICY "Authorized centers read tutorials" ON public.tutorials FOR SELECT TO authenticated
 USING(public.can_read_tutorial(id));
CREATE POLICY "Authorized readers download tutorial files" ON storage.objects FOR SELECT TO authenticated
 USING(bucket_id='tutorials' AND (public.has_role(auth.uid(),'super_admin') OR EXISTS(
 SELECT 1 FROM public.tutorials t WHERE public.can_read_tutorial(t.id)
 AND (t.file_url=storage.objects.name OR
 t.file_url LIKE '%/storage/v1/object/public/tutorials/' || storage.objects.name))));

ALTER TABLE public.order_items ADD COLUMN item_type text NOT NULL DEFAULT 'full_course';
ALTER TABLE public.order_items ADD CONSTRAINT order_item_type_valid CHECK(item_type IN ('full_course','exam_only'));
ALTER TABLE public.orders ADD COLUMN stock_released_at timestamptz;
UPDATE public.orders SET stock_released_at=updated_at WHERE status IN ('approved','completed') OR payment_status='paid';
CREATE UNIQUE INDEX orders_unique_razorpay_payment ON public.orders(razorpay_payment_id) WHERE razorpay_payment_id IS NOT NULL;
CREATE UNIQUE INDEX orders_unique_razorpay_order ON public.orders(razorpay_order_id) WHERE razorpay_order_id IS NOT NULL;
CREATE OR REPLACE FUNCTION public.guard_order_fields()
RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF current_user IN ('postgres','service_role') OR auth.role()='service_role' OR public.has_role(auth.uid(),'super_admin') THEN RETURN NEW; END IF;
 IF TG_OP='INSERT' THEN
 IF NEW.status IS DISTINCT FROM 'pending' OR NEW.payment_status IS DISTINCT FROM 'pending'
 OR NEW.razorpay_order_id IS NOT NULL OR NEW.razorpay_payment_id IS NOT NULL OR NEW.razorpay_signature IS NOT NULL
 OR NEW.payment_id IS NOT NULL OR NEW.approved_by IS NOT NULL OR NEW.coupon_id IS NOT NULL
 OR NEW.coupon_code IS NOT NULL OR NEW.discount_amount<>0 OR NEW.stock_released_at IS NOT NULL THEN
 RAISE EXCEPTION 'Payment and discount fields are server managed'; END IF;
 NEW.total_amount:=0;
 ELSE
 IF (to_jsonb(NEW)-'notes'-'updated_at') IS DISTINCT FROM (to_jsonb(OLD)-'notes'-'updated_at') THEN
 RAISE EXCEPTION 'Only the payment service or administrator can change order details'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_order_fields BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_order_fields();
CREATE OR REPLACE FUNCTION public.price_order_item()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; c public.courses; price numeric; target uuid;
BEGIN
 target:=CASE WHEN TG_OP='DELETE' THEN OLD.order_id ELSE NEW.order_id END;
 IF TG_OP='UPDATE' AND NEW.order_id IS DISTINCT FROM OLD.order_id THEN RAISE EXCEPTION 'Cannot move order items'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=target FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
 IF auth.role() IS DISTINCT FROM 'service_role' AND NOT public.has_role(auth.uid(),'super_admin')
 AND (auth.uid() IS NULL OR o.center_id IS DISTINCT FROM public.get_user_center_id(auth.uid())) THEN
 RAISE EXCEPTION 'Not authorized'; END IF;
 IF o.razorpay_order_id IS NOT NULL OR o.payment_status='paid' OR o.status NOT IN ('pending','pending_verification')
 OR o.stock_released_at IS NOT NULL OR o.coupon_id IS NOT NULL THEN RAISE EXCEPTION 'Order items are locked'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NEW.quantity IS NULL OR NEW.quantity<=0 OR NEW.quantity>10000 THEN RAISE EXCEPTION 'Invalid item quantity'; END IF;
 SELECT courses.* INTO c FROM public.courses JOIN public.stock_items si ON si.course_id=courses.id WHERE si.id=NEW.stock_item_id;
 IF NOT FOUND OR c.status IS DISTINCT FROM 'active' THEN RAISE EXCEPTION 'Course unavailable'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.center_courses cc JOIN public.courses assigned ON assigned.id=cc.course_id
 WHERE cc.center_id=o.center_id AND cc.status='active'
 AND (cc.valid_from IS NULL OR cc.valid_from<=CURRENT_DATE) AND (cc.valid_until IS NULL OR cc.valid_until>=CURRENT_DATE)
 AND (cc.course_id=c.id OR assigned.authorization_id=c.authorization_id)) THEN RAISE EXCEPTION 'Course not authorized'; END IF;
 price:=CASE WHEN NEW.item_type='exam_only' THEN COALESCE(c.exam_fee,0) ELSE c.fee END;
 IF price<=0 THEN RAISE EXCEPTION 'Course price unavailable'; END IF;
 NEW.unit_price:=price; NEW.total_price:=round(price*NEW.quantity,2); RETURN NEW;
END $$;
CREATE TRIGGER price_order_item BEFORE INSERT OR UPDATE OR DELETE ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.price_order_item();
CREATE OR REPLACE FUNCTION public.recalculate_order_total()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE target uuid; subtotal numeric;
BEGIN
 target:=CASE WHEN TG_OP='DELETE' THEN OLD.order_id ELSE NEW.order_id END;
 SELECT COALESCE(sum(total_price),0) INTO subtotal FROM public.order_items WHERE order_id=target;
 UPDATE public.orders SET total_amount=round(greatest(0,subtotal-discount_amount)*1.03,2) WHERE id=target;
 RETURN NULL;
END $$;
CREATE TRIGGER recalculate_order_total AFTER INSERT OR UPDATE OR DELETE ON public.order_items FOR EACH ROW EXECUTE FUNCTION public.recalculate_order_total();

CREATE OR REPLACE FUNCTION public.validate_coupon(_code text,_center_id uuid,_order_amount numeric)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.coupons; d numeric:=0; used_by_center integer;
BEGIN
 IF auth.uid() IS NULL OR (_center_id IS DISTINCT FROM public.get_user_center_id(auth.uid())
 AND NOT public.has_role(auth.uid(),'super_admin')) THEN RAISE EXCEPTION 'Not authorized'; END IF;
 IF _order_amount IS NULL OR _order_amount<=0 THEN RETURN jsonb_build_object('valid',false,'error','Invalid order amount'); END IF;
 SELECT * INTO c FROM public.coupons WHERE code=upper(trim(_code));
 IF NOT FOUND OR c.status<>'active' OR c.valid_from>now() OR (c.valid_until IS NOT NULL AND c.valid_until<now()) THEN
 RETURN jsonb_build_object('valid',false,'error','Coupon unavailable'); END IF;
 IF c.usage_limit IS NOT NULL AND c.usage_count>=c.usage_limit THEN RETURN jsonb_build_object('valid',false,'error','Coupon usage limit reached'); END IF;
 IF _order_amount<c.min_order_amount THEN RETURN jsonb_build_object('valid',false,'error','Minimum order amount not met'); END IF;
 IF c.per_center_limit IS NOT NULL THEN
 SELECT count(*) INTO used_by_center FROM public.coupon_redemptions WHERE coupon_id=c.id AND center_id=_center_id;
 IF used_by_center>=c.per_center_limit THEN RETURN jsonb_build_object('valid',false,'error','You have already used this coupon'); END IF;
 END IF;
 IF c.discount_type='percentage' THEN d:=round(_order_amount*c.discount_value/100,2);
 IF c.max_discount IS NOT NULL THEN d:=least(d,c.max_discount); END IF;
 ELSE d:=c.discount_value; END IF;
 d:=least(d,_order_amount);
 RETURN jsonb_build_object('valid',true,'coupon_id',c.id,'code',c.code,'discount_amount',d,'discount_type',c.discount_type,'discount_value',c.discount_value);
END $$;
CREATE OR REPLACE FUNCTION public.apply_coupon_to_order(_code text,_center_id uuid,_order_id uuid,_order_amount numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; subtotal numeric; v jsonb; cid uuid; d numeric;
BEGIN
 IF auth.uid() IS NULL OR (_center_id IS DISTINCT FROM public.get_user_center_id(auth.uid())
 AND NOT public.has_role(auth.uid(),'super_admin')) THEN RAISE EXCEPTION 'Not authorized'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND center_id=_center_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
 IF o.payment_status='paid' OR o.razorpay_order_id IS NOT NULL OR o.coupon_id IS NOT NULL
 OR o.status NOT IN ('pending','pending_verification') THEN RAISE EXCEPTION 'Order is locked'; END IF;
 -- Serialize redemptions for each coupon, including concurrent orders from one center.
 PERFORM 1 FROM public.coupons WHERE code=upper(trim(_code)) FOR UPDATE;
 SELECT sum(total_price) INTO subtotal FROM public.order_items WHERE order_id=o.id;
 v:=public.validate_coupon(_code,_center_id,subtotal);
 IF NOT (v->>'valid')::boolean THEN RETURN v; END IF;
 cid:=(v->>'coupon_id')::uuid; d:=(v->>'discount_amount')::numeric;
 UPDATE public.coupons SET usage_count=usage_count+1,updated_at=now() WHERE id=cid;
 INSERT INTO public.coupon_redemptions(coupon_id,center_id,order_id,discount_amount) VALUES(cid,o.center_id,o.id,d);
 UPDATE public.orders SET coupon_id=cid,coupon_code=v->>'code',discount_amount=d,total_amount=round((subtotal-d)*1.03,2) WHERE id=o.id;
 RETURN v;
END $$;
REVOKE EXECUTE ON FUNCTION public.validate_coupon(text,uuid,numeric),public.apply_coupon_to_order(text,uuid,uuid,numeric) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.validate_coupon(text,uuid,numeric),public.apply_coupon_to_order(text,uuid,uuid,numeric) TO authenticated,service_role;

-- Atomic approval and stock release. Only verified server payment calls or explicit office approval may reach this function.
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
 payment_status=CASE WHEN _payment_id IS NOT NULL THEN 'paid' ELSE payment_status END,
 razorpay_payment_id=COALESCE(_payment_id,razorpay_payment_id),payment_id=COALESCE(_payment_id,payment_id),
 razorpay_signature=COALESCE(_signature,razorpay_signature) WHERE id=o.id;
END $$;
REVOKE EXECUTE ON FUNCTION public.finalize_order(uuid,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.finalize_order(uuid,text,text,text) TO authenticated,service_role;
