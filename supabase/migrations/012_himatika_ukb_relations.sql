-- UKB dikelola bidang, dan program kerja bisa ditautkan ke UKB. Aman dijalankan lebih dari sekali.
alter table public.ukb
  add column if not exists department_id uuid references public.departments(id) on delete set null;
alter table public.programs
  add column if not exists ukb_id uuid references public.ukb(id) on delete set null;
