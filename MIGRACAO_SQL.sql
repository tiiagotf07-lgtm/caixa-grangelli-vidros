-- Função transacional para registrar uma venda e baixar o estoque com segurança.
-- Aplicada no projeto exclusivo Supabase grangelli-vidros.
create or replace function public.register_pos_sale(
  p_cash_session_id uuid, p_items jsonb, p_payment_method text,
  p_subtotal numeric, p_discount numeric default 0
) returns uuid language plpgsql set search_path = public as $$
declare v_sale_id uuid; v_item record; v_product_name text; v_barcode text; v_qty numeric;
begin
  if (auth.jwt() ->> 'email') <> 'tiiago.tf07@gmail.com' then raise exception 'Acesso não autorizado.'; end if;
  if p_payment_method not in ('cash','pix','debit','credit','other') then raise exception 'Forma de pagamento inválida.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'A venda precisa conter itens.'; end if;
  if p_subtotal < 0 or coalesce(p_discount,0) < 0 or p_discount > p_subtotal then raise exception 'Valores da venda inválidos.'; end if;
  perform 1 from public.cash_sessions where id=p_cash_session_id and status='open' for update;
  if not found then raise exception 'O caixa não está aberto.'; end if;
  insert into public.sales(cash_session_id,subtotal,discount,total,payment_method,status)
  values(p_cash_session_id,p_subtotal,coalesce(p_discount,0),p_subtotal-coalesce(p_discount,0),p_payment_method,'completed') returning id into v_sale_id;
  for v_item in select * from jsonb_to_recordset(p_items) as x(product_id uuid,quantity numeric,unit_price numeric) loop
    v_qty:=v_item.quantity;
    if v_qty is null or v_qty<=0 or v_item.unit_price is null or v_item.unit_price<0 then raise exception 'Quantidade ou preço inválido.'; end if;
    update public.products set stock=stock-v_qty,updated_at=now() where id=v_item.product_id and active=true and stock>=v_qty returning name,barcode into v_product_name,v_barcode;
    if not found then raise exception 'Produto indisponível ou estoque insuficiente.'; end if;
    insert into public.sale_items(sale_id,product_id,product_name,barcode,quantity,unit_price,total)
    values(v_sale_id,v_item.product_id,v_product_name,v_barcode,v_qty,v_item.unit_price,v_qty*v_item.unit_price);
  end loop;
  return v_sale_id;
end; $$;
grant execute on function public.register_pos_sale(uuid,jsonb,text,numeric,numeric) to authenticated;
