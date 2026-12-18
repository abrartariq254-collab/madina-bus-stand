-- Review before running. These policies allow public read-only access to timetable data,
-- and allow the public to submit private-trip enquiries. Bookings remain protected.
-- Admin write policies rely on profiles.role; keep profiles readable only by the owner.

alter table public.profiles enable row level security;
alter table public.buses enable row level security;
alter table public.bus_seats enable row level security;
alter table public.routes enable row level security;
alter table public.schedules enable row level security;
alter table public.trips enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_seats enable row level security;
alter table public.private_trip_requests enable row level security;

drop policy if exists "Public read active buses" on public.buses;
create policy "Public read active buses" on public.buses
for select to anon, authenticated using (active = true);

drop policy if exists "Public read bus seats" on public.bus_seats;
create policy "Public read bus seats" on public.bus_seats
for select to anon, authenticated using (true);

drop policy if exists "Public read active routes" on public.routes;
create policy "Public read active routes" on public.routes
for select to anon, authenticated using (active = true);

drop policy if exists "Public read active schedules" on public.schedules;
create policy "Public read active schedules" on public.schedules
for select to anon, authenticated using (active = true);

drop policy if exists "Public read open trips" on public.trips;
create policy "Public read open trips" on public.trips
for select to anon, authenticated using (status = 'open');

drop policy if exists "Public submit private trip requests" on public.private_trip_requests;
create policy "Public submit private trip requests" on public.private_trip_requests
for insert to anon, authenticated with check (status = 'new');

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
for select to authenticated using (id = auth.uid());

-- Admin-only access to operational records. The role lookup uses the caller's own profile.
drop policy if exists "Admins manage buses" on public.buses;
create policy "Admins manage buses" on public.buses
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage seats" on public.bus_seats;
create policy "Admins manage seats" on public.bus_seats
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage routes" on public.routes;
create policy "Admins manage routes" on public.routes
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage schedules" on public.schedules;
create policy "Admins manage schedules" on public.schedules
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage trips" on public.trips;
create policy "Admins manage trips" on public.trips
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage bookings" on public.bookings;
create policy "Admins manage bookings" on public.bookings
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage booking seats" on public.booking_seats;
create policy "Admins manage booking seats" on public.booking_seats
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "Admins manage private requests" on public.private_trip_requests;
create policy "Admins manage private requests" on public.private_trip_requests
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
