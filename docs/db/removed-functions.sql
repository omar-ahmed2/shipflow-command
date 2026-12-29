-- الدوال دي اتشالت من الداتابيز في 29 ديسمبر 2026 لأن مفيش حاجة بتستخدمها.
-- محفوظة هنا عشان لو احتجنا نرجّعها: نفّذ الملف ده زي ما هو.

CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
 RETURNS TABLE(total_shipments bigint, pending_shipments bigint, delivered_shipments bigint, returned_shipments bigint, cancelled_shipments bigint, active_couriers bigint, active_sellers bigint, today_shipments bigint, total_revenue numeric, avg_delivery_time_hours numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_role user_role;
BEGIN
    -- التحقق من الـ Admin
    SELECT role INTO v_role FROM public.users WHERE id = auth.uid();
    
    IF v_role != 'admin'::user_role THEN
        RAISE EXCEPTION 'Access denied: Admin only';
    END IF;

    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM public.shipments) as total_shipments,
        (SELECT COUNT(*) FROM public.shipments WHERE status = 'pending') as pending_shipments,
        (SELECT COUNT(*) FROM public.shipments WHERE status = 'delivered') as delivered_shipments,
        (SELECT COUNT(*) FROM public.shipments WHERE status = 'returned') as returned_shipments,
        (SELECT COUNT(*) FROM public.shipments WHERE status = 'cancelled') as cancelled_shipments,
        (SELECT COUNT(*) FROM public.couriers WHERE status = 'active') as active_couriers,
        (SELECT COUNT(*) FROM public.sellers WHERE status = 'active') as active_sellers,
        (SELECT COUNT(*) FROM public.shipments WHERE DATE(created_at) = CURRENT_DATE) as today_shipments,
        (SELECT COALESCE(SUM(price), 0) FROM public.shipments WHERE status = 'delivered') as total_revenue,
        (SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (delivered_at - created_at))/3600), 0) 
         FROM public.shipments 
         WHERE status = 'delivered' AND delivered_at IS NOT NULL) as avg_delivery_time_hours;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.get_courier_dashboard_stats(p_courier_id uuid)
 RETURNS TABLE(assigned_shipments bigint, delivered_today bigint, pending_delivery bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_user_id uuid;
    v_role user_role;
BEGIN
    v_user_id := auth.uid();
    
    SELECT role INTO v_role FROM public.users WHERE id = v_user_id;
    
    -- Courier يرى stats الخاصة به فقط
    IF v_role = 'courier'::user_role THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.couriers 
            WHERE id = p_courier_id AND user_id = v_user_id
        ) THEN
            RAISE EXCEPTION 'Access denied: Cannot view other courier stats';
        END IF;
    ELSIF v_role != 'admin'::user_role THEN
        RAISE EXCEPTION 'Access denied';
    END IF;

    RETURN QUERY
    SELECT 
        COUNT(*) FILTER (WHERE courier_id = p_courier_id) as assigned_shipments,
        COUNT(*) FILTER (WHERE courier_id = p_courier_id AND status = 'delivered' AND DATE(delivered_at) = CURRENT_DATE) as delivered_today,
        COUNT(*) FILTER (WHERE courier_id = p_courier_id AND status IN ('assigned', 'out_for_delivery')) as pending_delivery
    FROM public.shipments;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.get_my_role()
 RETURNS user_role
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT role FROM public.users WHERE id = auth.uid();
$function$
;

CREATE OR REPLACE FUNCTION public.get_seller_dashboard_stats(p_seller_id uuid)
 RETURNS TABLE(total_shipments bigint, pending_shipments bigint, delivered_shipments bigint, total_revenue numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_user_id uuid;
    v_role user_role;
BEGIN
    v_user_id := auth.uid();
    
    -- التحقق من الـ Role
    SELECT role INTO v_role FROM public.users WHERE id = v_user_id;
    
    -- Seller يرى stats الخاصة به فقط
    IF v_role = 'seller'::user_role THEN
        -- التحقق من أن الـ seller_id ينتمي للمستخدم
        IF NOT EXISTS (
            SELECT 1 FROM public.sellers 
            WHERE id = p_seller_id AND user_id = v_user_id
        ) THEN
            RAISE EXCEPTION 'Access denied: Cannot view other seller stats';
        END IF;
    ELSIF v_role != 'admin'::user_role THEN
        RAISE EXCEPTION 'Access denied';
    END IF;

    RETURN QUERY
    SELECT 
        COUNT(*) as total_shipments,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_shipments,
        COUNT(*) FILTER (WHERE status = 'delivered') as delivered_shipments,
        COALESCE(SUM(price) FILTER (WHERE status = 'delivered'), 0) as total_revenue
    FROM public.shipments
    WHERE seller_id = p_seller_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.search_shipments(search_term text, status_filter shipment_status DEFAULT NULL::shipment_status, date_from date DEFAULT NULL::date, date_to date DEFAULT NULL::date, limit_count integer DEFAULT 50)
 RETURNS TABLE(id uuid, tracking_id text, customer_name text, customer_phone text, address text, city text, status shipment_status, price numeric, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
    RETURN QUERY
    SELECT 
        s.id,
        s.tracking_id,
        s.customer_name,
        s.customer_phone,
        s.address,
        s.city,
        s.status,
        s.price,
        s.created_at
    FROM public.shipments s
    WHERE 
        -- Search term matching
        (search_term IS NULL OR 
         s.tracking_id ILIKE '%' || search_term || '%' OR
         s.customer_name ILIKE '%' || search_term || '%' OR
         s.customer_phone ILIKE '%' || search_term || '%')
        -- Status filter
        AND (status_filter IS NULL OR s.status = status_filter)
        -- Date range
        AND (date_from IS NULL OR DATE(s.created_at) >= date_from)
        AND (date_to IS NULL OR DATE(s.created_at) <= date_to)
        -- RLS check
        AND (
            (SELECT role FROM public.users WHERE id = (select auth.uid())) = 'admin'::user_role
            OR s.courier_id IN (SELECT c.id FROM public.couriers c WHERE c.user_id = (select auth.uid()))
            OR s.seller_id IN (SELECT sel.id FROM public.sellers sel WHERE sel.user_id = (select auth.uid()))
        )
    ORDER BY s.created_at DESC
    LIMIT limit_count;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$
;
