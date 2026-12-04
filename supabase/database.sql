
-- Customer account access
create policy "Customers view own orders"
on public.orders
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Customers view own order items"
on public.order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_items.order_id
      and o.user_id = (select auth.uid())
  )
);

-- Customers submit their own service enquiries
create policy "Customers submit service requests"
on public.service_requests
for insert
to authenticated
with check (user_id = (select auth.uid()));

-- Customers submit support tickets
create policy "Customers submit support tickets"
on public.support_tickets
for insert
to authenticated
with check (user_id = (select auth.uid()));
