-- =====================================================================
-- MAI OPPORTUNITIES — Nonprofit Entrepreneur Support Platform
-- Version: 2026.09.08.001
-- =====================================================================

-- Extend user roles to include nonprofit roles
alter table public.users drop constraint if exists users_role_check;
alter table public.users add constraint users_role_check check (role in ('CEO','HR_MANAGER','EMPLOYEE','CUSTOMER','NONPROFIT_ADMIN','NONPROFIT_STAFF','ENTREPRENEUR','PARTNER','VOLUNTEER'));

-- =====================================================================
-- ENTREPRENEUR PROFILES
-- =====================================================================
create table if not exists public.entrepreneur_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'ACTIVE' check (status in ('ACTIVE','SUSPENDED','GRADUATED','INACTIVE')),
  location_country text,
  location_state text,
  location_city text,
  location_zip text,
  location_detected text,
  profile_picture_url text,
  bio text,
  phone text,
  preferred_contact text check (preferred_contact in ('EMAIL','PHONE','TEXT')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_entrepreneur_user unique (user_id)
);
alter table public.entrepreneur_profiles enable row level security;

-- =====================================================================
-- BUSINESSES
-- =====================================================================
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  business_name text,
  business_idea text,
  industry text,
  business_description text,
  business_stage text check (business_stage in ('IDEA','PLANNING','FORMATION','OPERATING','SCALING')),
  target_customer text,
  business_location text,
  website text,
  social_media jsonb default '{}'::jsonb,
  funding_needs text,
  legal_structure text check (legal_structure in ('SOLE_PROPRIETORSHIP','LLC','PARTNERSHIP','CORPORATION','NONPROFIT','OTHER')),
  status text not null default 'DRAFT' check (status in ('DRAFT','ACTIVE','LAUNCHED','INACTIVE')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.businesses enable row level security;

-- =====================================================================
-- PROGRAM STRUCTURE
-- =====================================================================
create table if not exists public.program_tracks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_days int not null default 14,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.program_tracks enable row level security;

create table if not exists public.program_modules (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.program_tracks(id) on delete cascade,
  title text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.program_modules enable row level security;

create table if not exists public.program_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.program_modules(id) on delete cascade,
  title text not null,
  content text,
  day_number int not null,
  lesson_type text not null default 'LESSON' check (lesson_type in ('LESSON','ASSIGNMENT','QUIZ','REVIEW')),
  estimated_minutes int,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.program_lessons enable row level security;

-- =====================================================================
-- ENROLLMENTS & PROGRESS
-- =====================================================================
create table if not exists public.program_enrollments (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  track_id uuid not null references public.program_tracks(id) on delete cascade,
  status text not null default 'ENROLLED' check (status in ('ENROLLED','IN_PROGRESS','COMPLETED','DROPPED','LOCKED')),
  started_at timestamptz,
  completed_at timestamptz,
  next_available_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_enrollment unique (entrepreneur_id, track_id)
);
alter table public.program_enrollments enable row level security;

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.program_enrollments(id) on delete cascade,
  lesson_id uuid not null references public.program_lessons(id) on delete cascade,
  status text not null default 'NOT_STARTED' check (status in ('NOT_STARTED','IN_PROGRESS','COMPLETED','SKIPPED')),
  started_at timestamptz,
  completed_at timestamptz,
  time_spent_seconds int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_lesson_progress unique (enrollment_id, lesson_id)
);
alter table public.lesson_progress enable row level security;

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.program_lessons(id) on delete cascade,
  title text not null,
  instructions text,
  max_score int not null default 100,
  passing_score int not null default 70,
  created_at timestamptz not null default now()
);
alter table public.assignments enable row level security;

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  enrollment_id uuid not null references public.program_enrollments(id) on delete cascade,
  content text,
  files jsonb default '[]'::jsonb,
  score int,
  feedback text,
  status text not null default 'SUBMITTED' check (status in ('SUBMITTED','REVIEWED','REVISION_REQUESTED','PASSED','FAILED')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.assignment_submissions enable row level security;

-- =====================================================================
-- BUSINESS PLANS
-- =====================================================================
create table if not exists public.business_plans (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  title text not null,
  status text not null default 'DRAFT' check (status in ('DRAFT','IN_PROGRESS','COMPLETED','ARCHIVED')),
  overall_completion_pct int not null default 0 check (overall_completion_pct >= 0 and overall_completion_pct <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.business_plans enable row level security;

create table if not exists public.business_plan_sections (
  id uuid primary key default gen_random_uuid(),
  business_plan_id uuid not null references public.business_plans(id) on delete cascade,
  section_key text not null,
  title text not null,
  content text,
  word_count int not null default 0,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_plan_section unique (business_plan_id, section_key)
);
alter table public.business_plan_sections enable row level security;

-- =====================================================================
-- DOCUMENTS & SIGNATURES
-- =====================================================================
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  folder text not null default 'Other',
  title text not null,
  file_name text,
  file_type text,
  file_size_bytes bigint,
  storage_path text,
  content text,
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.documents enable row level security;

create table if not exists public.document_signatures (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  signed_by uuid references public.users(id),
  signature_type text not null check (signature_type in ('DRAWN','TYPED','UPLOADED')),
  signature_data text,
  signed_at timestamptz not null default now(),
  ip_address text,
  user_agent text,
  audit_note text
);
alter table public.document_signatures enable row level security;

-- =====================================================================
-- LOCAL RESOURCES
-- =====================================================================
create table if not exists public.resource_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  icon text,
  sort_order int not null default 0
);
alter table public.resource_categories enable row level security;

create table if not exists public.local_resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category_id uuid references public.resource_categories(id) on delete set null,
  website text,
  phone text,
  email text,
  address text,
  country text,
  state text,
  city text,
  zip text,
  services jsonb default '[]'::jsonb,
  eligibility text,
  languages text[] default array[]::text[],
  funding_programs jsonb default '[]'::jsonb,
  events jsonb default '[]'::jsonb,
  status text not null default 'PENDING' check (status in ('PENDING','VERIFIED','REJECTED','SUSPENDED')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.local_resources enable row level security;

-- =====================================================================
-- PARTNER ORGANIZATIONS
-- =====================================================================
create table if not exists public.partner_organizations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  organization_name text not null,
  description text,
  website text,
  contact_name text,
  contact_email text,
  contact_phone text,
  address text,
  service_area text,
  services jsonb default '[]'::jsonb,
  eligibility_requirements text,
  industries_served text[] default array[]::text[],
  languages text[] default array[]::text[],
  funding_programs jsonb default '[]'::jsonb,
  events jsonb default '[]'::jsonb,
  application_links jsonb default '[]'::jsonb,
  mentorship_programs jsonb default '[]'::jsonb,
  status text not null default 'PENDING' check (status in ('PENDING','VERIFIED','REJECTED','SUSPENDED')),
  rejection_reason text,
  verified_at timestamptz,
  verified_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.partner_organizations enable row level security;

-- =====================================================================
-- GRANT PROGRAMS
-- =====================================================================
create table if not exists public.grant_programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  max_award_amount_cents int not null default 100000,
  min_award_amount_cents int not null default 10000,
  currency text not null default 'USD',
  eligible_expenses jsonb default '[]'::jsonb,
  requirements jsonb default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.grant_programs enable row level security;

create table if not exists public.grant_applications (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  program_id uuid not null references public.grant_programs(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  business_plan_id uuid references public.business_plans(id) on delete set null,
  status text not null default 'DRAFT' check (status in ('DRAFT','SUBMITTED','UNDER_REVIEW','INFO_REQUESTED','APPROVED','DENIED','AWARDED','COMPLETED')),
  funding_request_cents int,
  use_of_funds text,
  supporting_documents jsonb default '[]'::jsonb,
  assigned_reviewer uuid references public.users(id) on delete set null,
  score int check (score >= 0 and score <= 100),
  award_amount_cents int,
  reviewer_notes text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  awarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.grant_applications enable row level security;

create table if not exists public.grant_disbursements (
  id uuid primary key default gen_random_uuid(),
  grant_application_id uuid not null references public.grant_applications(id) on delete cascade,
  amount_cents int not null,
  method text check (method in ('CHECK','ACH','WIRE','CARD','OTHER')),
  reference text,
  receipt_url text,
  notes text,
  disbursed_at timestamptz not null default now(),
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.grant_disbursements enable row level security;

-- =====================================================================
-- DONATIONS & SPONSORS
-- =====================================================================
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text,
  donor_email text,
  donor_type text not null default 'INDIVIDUAL' check (donor_type in ('INDIVIDUAL','ORGANIZATION','CORPORATE','SPONSOR')),
  amount_cents int not null,
  currency text not null default 'USD',
  frequency text not null default 'ONE_TIME' check (frequency in ('ONE_TIME','MONTHLY')),
  campaign text,
  sponsor_an_entrepreneur boolean not null default false,
  message text,
  payment_provider text,
  payment_id text,
  receipt_url text,
  status text not null default 'PENDING' check (status in ('PENDING','COMPLETED','FAILED','REFUNDED')),
  created_at timestamptz not null default now()
);
alter table public.donations enable row level security;

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  organization_name text not null,
  contact_name text,
  contact_email text,
  sponsorship_level text,
  amount_cents int,
  start_date date,
  end_date date,
  benefits jsonb default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.sponsors enable row level security;

-- =====================================================================
-- VOLUNTEERS & MENTORS
-- =====================================================================
create table if not exists public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  interests text[] default array[]::text[],
  availability text,
  experience text,
  motivation text,
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','REJECTED','ACTIVE','INACTIVE')),
  reviewed_at timestamptz,
  reviewed_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.volunteer_applications enable row level security;

create table if not exists public.mentor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  full_name text not null,
  email text not null,
  bio text,
  expertise text[] default array[]::text[],
  industries text[] default array[]::text[],
  availability text,
  hourly_rate_cents int,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.mentor_profiles enable row level security;

-- =====================================================================
-- MESSAGES
-- =====================================================================
create table if not exists public.nonprofit_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.users(id) on delete set null,
  recipient_id uuid references public.users(id) on delete set null,
  subject text,
  body text not null,
  category text not null default 'GENERAL' check (category in ('GENERAL','GRANT','PROGRAM','SUPPORT','PARTNERSHIP')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.nonprofit_messages enable row level security;

-- =====================================================================
-- CERTIFICATES & BENEFITS
-- =====================================================================
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  enrollment_id uuid references public.program_enrollments(id) on delete set null,
  certificate_id text not null unique,
  name text not null,
  program_name text not null,
  completed_at timestamptz not null default now(),
  pdf_url text,
  verification_token text not null unique,
  revoked boolean not null default false
);
alter table public.certificates enable row level security;

create table if not exists public.graduate_benefits (
  id uuid primary key default gen_random_uuid(),
  entrepreneur_id uuid not null references public.entrepreneur_profiles(id) on delete cascade,
  benefit_type text not null check (benefit_type in ('MAI_CORP_DISCOUNT','GRANT_ELIGIBLE','RESOURCE_ACCESS')),
  description text,
  discount_pct int,
  eligible_services jsonb default '[]'::jsonb,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.graduate_benefits enable row level security;

-- =====================================================================
-- AUDIT LOGS
-- =====================================================================
create table if not exists public.opportunity_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  changes jsonb default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.opportunity_audit_logs enable row level security;

-- =====================================================================
-- NONPROFIT ADMIN ROLES (separate from MAI Corp roles)
-- =====================================================================
create table if not exists public.opportunity_admin_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('SUPER_ADMIN','PROGRAM_ADMIN','GRANT_REVIEWER','RESOURCE_ADMIN','PARTNER_ADMIN','VOLUNTEER_COORDINATOR','FINANCE_ADMIN','READ_ONLY')),
  permissions jsonb default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint unique_admin_role unique (user_id, role)
);
alter table public.opportunity_admin_roles enable row level security;

-- =====================================================================
-- SEED DATA
-- =====================================================================
insert into public.program_tracks (name, description, duration_days)
values ('Entrepreneur Readiness Program', '14-day program to transform your business idea into a launch-ready plan.', 14)
on conflict do nothing;

insert into public.resource_categories (name, description, sort_order)
values
  ('Business Incubators', 'Incubators offering workspace, mentorship, and resources.', 1),
  ('Accelerators', 'Programs designed to accelerate early-stage businesses.', 2),
  ('Chambers of Commerce', 'Local business networking and advocacy organizations.', 3),
  ('Workforce Programs', 'Employment and workforce development resources.', 4),
  ('Community Development', 'Organizations focused on community economic development.', 5),
  ('Mentorship', 'Mentorship and coaching programs for entrepreneurs.', 6),
  ('Education', 'Universities, community colleges, and training programs.', 7),
  ('Coworking', 'Coworking spaces for entrepreneurs and small businesses.', 8),
  ('Funding', 'Grants, loans, and funding programs.', 9),
  ('Government', 'Government programs and regulatory resources.', 10),
  ('Legal', 'Legal assistance and pro bono services.', 11),
  ('Accounting', 'Accounting and bookkeeping assistance.', 12),
  ('Marketing', 'Marketing and branding assistance.', 13),
  ('Networking', 'Networking organizations and events.', 14)
on conflict do nothing;
