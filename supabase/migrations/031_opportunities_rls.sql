-- =====================================================================
-- MAI OPPORTUNITIES — Row Level Security Policies
-- Version: 2026.09.08.002
-- =====================================================================

-- Helper functions for nonprofit access control
create or replace function public.is_opportunity_admin(uid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.opportunity_admin_roles
    where user_id = uid and active = true
  );
$$;

create or replace function public.is_entrepreneur(uid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.entrepreneur_profiles
    where user_id = uid and status = 'ACTIVE'
  );
$$;

create or replace function public.get_entrepreneur_id(uid uuid)
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from public.entrepreneur_profiles where user_id = uid limit 1;
$$;

-- ENTREPRENEUR PROFILES
drop policy if exists ep_read_own on public.entrepreneur_profiles;
drop policy if exists ep_write_own on public.entrepreneur_profiles;
drop policy if exists ep_admin_all on public.entrepreneur_profiles;
create policy ep_read_own on public.entrepreneur_profiles for select using (user_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy ep_write_own on public.entrepreneur_profiles for insert with check (user_id = auth.uid());
create policy ep_update_own on public.entrepreneur_profiles for update using (user_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy ep_admin_all on public.entrepreneur_profiles for all using (public.is_opportunity_admin(auth.uid()));

-- BUSINESSES
drop policy if exists biz_read_own on public.businesses;
drop policy if exists biz_write_own on public.businesses;
drop policy if exists biz_admin_all on public.businesses;
create policy biz_read_own on public.businesses for select using (user_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy biz_write_own on public.businesses for insert with check (user_id = auth.uid());
create policy biz_update_own on public.businesses for update using (user_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy biz_admin_all on public.businesses for all using (public.is_opportunity_admin(auth.uid()));

-- PROGRAM TRACKS (public read, admin write)
drop policy if exists tracks_read_all on public.program_tracks;
drop policy if exists tracks_admin_write on public.program_tracks;
create policy tracks_read_all on public.program_tracks for select using (true);
create policy tracks_admin_write on public.program_tracks for all using (public.is_opportunity_admin(auth.uid()));

-- PROGRAM MODULES (public read, admin write)
drop policy if exists modules_read_all on public.program_modules;
drop policy if exists modules_admin_write on public.program_modules;
create policy modules_read_all on public.program_modules for select using (true);
create policy modules_admin_write on public.program_modules for all using (public.is_opportunity_admin(auth.uid()));

-- PROGRAM LESSONS (public read, admin write)
drop policy if exists lessons_read_all on public.program_lessons;
drop policy if exists lessons_admin_write on public.program_lessons;
create policy lessons_read_all on public.program_lessons for select using (true);
create policy lessons_admin_write on public.program_lessons for all using (public.is_opportunity_admin(auth.uid()));

-- ENROLLMENTS
drop policy if exists enr_read_own on public.program_enrollments;
drop policy if exists enr_write_own on public.program_enrollments;
drop policy if exists enr_admin_all on public.program_enrollments;
create policy enr_read_own on public.program_enrollments for select using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy enr_write_own on public.program_enrollments for insert with check (entrepreneur_id = public.get_entrepreneur_id(auth.uid()));
create policy enr_update_own on public.program_enrollments for update using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy enr_admin_all on public.program_enrollments for all using (public.is_opportunity_admin(auth.uid()));

-- LESSON PROGRESS
drop policy if exists lp_read_own on public.lesson_progress;
drop policy if exists lp_write_own on public.lesson_progress;
drop policy if exists lp_admin_all on public.lesson_progress;
create policy lp_read_own on public.lesson_progress for select using (enrollment_id in (select id from public.program_enrollments where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy lp_write_own on public.lesson_progress for insert with check (enrollment_id in (select id from public.program_enrollments where entrepreneur_id = public.get_entrepreneur_id(auth.uid())));
create policy lp_update_own on public.lesson_progress for update using (enrollment_id in (select id from public.program_enrollments where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy lp_admin_all on public.lesson_progress for all using (public.is_opportunity_admin(auth.uid()));

-- ASSIGNMENTS
drop policy if exists assign_read_all on public.assignments;
drop policy if exists assign_admin_write on public.assignments;
create policy assign_read_all on public.assignments for select using (true);
create policy assign_admin_write on public.assignments for all using (public.is_opportunity_admin(auth.uid()));

-- ASSIGNMENT SUBMISSIONS
drop policy if exists sub_read_own on public.assignment_submissions;
drop policy if exists sub_write_own on public.assignment_submissions;
drop policy if exists sub_admin_all on public.assignment_submissions;
create policy sub_read_own on public.assignment_submissions for select using (enrollment_id in (select id from public.program_enrollments where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy sub_write_own on public.assignment_submissions for insert with check (enrollment_id in (select id from public.program_enrollments where entrepreneur_id = public.get_entrepreneur_id(auth.uid())));
create policy sub_update_own on public.assignment_submissions for update using (enrollment_id in (select id from public.program_enrollments where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy sub_admin_all on public.assignment_submissions for all using (public.is_opportunity_admin(auth.uid()));

-- BUSINESS PLANS
drop policy if exists bp_read_own on public.business_plans;
drop policy if exists bp_write_own on public.business_plans;
drop policy if exists bp_admin_all on public.business_plans;
create policy bp_read_own on public.business_plans for select using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy bp_write_own on public.business_plans for insert with check (entrepreneur_id = public.get_entrepreneur_id(auth.uid()));
create policy bp_update_own on public.business_plans for update using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy bp_admin_all on public.business_plans for all using (public.is_opportunity_admin(auth.uid()));

-- BUSINESS PLAN SECTIONS
drop policy if exists bps_read_own on public.business_plan_sections;
drop policy if exists bps_write_own on public.business_plan_sections;
drop policy if exists bps_admin_all on public.business_plan_sections;
create policy bps_read_own on public.business_plan_sections for select using (business_plan_id in (select id from public.business_plans where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy bps_write_own on public.business_plan_sections for insert with check (business_plan_id in (select id from public.business_plans where entrepreneur_id = public.get_entrepreneur_id(auth.uid())));
create policy bps_update_own on public.business_plan_sections for update using (business_plan_id in (select id from public.business_plans where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy bps_admin_all on public.business_plan_sections for all using (public.is_opportunity_admin(auth.uid()));

-- DOCUMENTS
drop policy if exists doc_read_own on public.documents;
drop policy if exists doc_write_own on public.documents;
drop policy if exists doc_admin_all on public.documents;
create policy doc_read_own on public.documents for select using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or shared = true or public.is_opportunity_admin(auth.uid()));
create policy doc_write_own on public.documents for insert with check (entrepreneur_id = public.get_entrepreneur_id(auth.uid()));
create policy doc_update_own on public.documents for update using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy doc_admin_all on public.documents for all using (public.is_opportunity_admin(auth.uid()));

-- DOCUMENT SIGNATURES
drop policy if exists ds_read_own on public.document_signatures;
drop policy if exists ds_write_own on public.document_signatures;
drop policy if exists ds_admin_all on public.document_signatures;
create policy ds_read_own on public.document_signatures for select using (document_id in (select id from public.documents where entrepreneur_id = public.get_entrepreneur_id(auth.uid())) or public.is_opportunity_admin(auth.uid()));
create policy ds_write_own on public.document_signatures for insert with check (document_id in (select id from public.documents where entrepreneur_id = public.get_entrepreneur_id(auth.uid())));
create policy ds_admin_all on public.document_signatures for all using (public.is_opportunity_admin(auth.uid()));

-- RESOURCE CATEGORIES (public read, admin write)
drop policy if exists rc_read_all on public.resource_categories;
drop policy if exists rc_admin_write on public.resource_categories;
create policy rc_read_all on public.resource_categories for select using (true);
create policy rc_admin_write on public.resource_categories for all using (public.is_opportunity_admin(auth.uid()));

-- LOCAL RESOURCES
drop policy if exists lr_read_all on public.local_resources;
drop policy if exists lr_write_own on public.local_resources;
drop policy if exists lr_admin_all on public.local_resources;
create policy lr_read_all on public.local_resources for select using (status in ('VERIFIED') or public.is_opportunity_admin(auth.uid()));
create policy lr_write_own on public.local_resources for insert with check (true);
create policy lr_update_own on public.local_resources for update using (public.is_opportunity_admin(auth.uid()));
create policy lr_admin_all on public.local_resources for all using (public.is_opportunity_admin(auth.uid()));

-- PARTNER ORGANIZATIONS
drop policy if exists po_read_all on public.partner_organizations;
drop policy if exists po_write_own on public.partner_organizations;
drop policy if exists po_admin_all on public.partner_organizations;
create policy po_read_all on public.partner_organizations for select using (status = 'VERIFIED' or user_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy po_write_own on public.partner_organizations for insert with check (user_id = auth.uid());
create policy po_update_own on public.partner_organizations for update using (user_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy po_admin_all on public.partner_organizations for all using (public.is_opportunity_admin(auth.uid()));

-- GRANT PROGRAMS (public read active, admin write)
drop policy if exists gp_read_all on public.grant_programs;
drop policy if exists gp_admin_write on public.grant_programs;
create policy gp_read_all on public.grant_programs for select using (active = true or public.is_opportunity_admin(auth.uid()));
create policy gp_admin_write on public.grant_programs for all using (public.is_opportunity_admin(auth.uid()));

-- GRANT APPLICATIONS
drop policy if exists ga_read_own on public.grant_applications;
drop policy if exists ga_write_own on public.grant_applications;
drop policy if exists ga_admin_all on public.grant_applications;
create policy ga_read_own on public.grant_applications for select using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or assigned_reviewer = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy ga_write_own on public.grant_applications for insert with check (entrepreneur_id = public.get_entrepreneur_id(auth.uid()));
create policy ga_update_own on public.grant_applications for update using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or assigned_reviewer = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy ga_admin_all on public.grant_applications for all using (public.is_opportunity_admin(auth.uid()));

-- GRANT DISBURSEMENTS (admin only)
drop policy if exists gd_admin_all on public.grant_disbursements;
drop policy if exists gd_read_reviewer on public.grant_disbursements;
create policy gd_admin_all on public.grant_disbursements for all using (public.is_opportunity_admin(auth.uid()));
create policy gd_read_reviewer on public.grant_disbursements for select using (grant_application_id in (select id from public.grant_applications where assigned_reviewer = auth.uid()) or public.is_opportunity_admin(auth.uid()));

-- DONATIONS (public insert, admin read all)
drop policy if exists don_public_insert on public.donations;
drop policy if exists don_admin_all on public.donations;
create policy don_public_insert on public.donations for insert with check (true);
create policy don_admin_all on public.donations for all using (public.is_opportunity_admin(auth.uid()));

-- SPONSORS (admin only)
drop policy if exists sp_admin_all on public.sponsors;
create policy sp_admin_all on public.sponsors for all using (public.is_opportunity_admin(auth.uid()));

-- VOLUNTEER APPLICATIONS (public insert, admin read all)
drop policy if exists va_public_insert on public.volunteer_applications;
drop policy if exists va_admin_all on public.volunteer_applications;
create policy va_public_insert on public.volunteer_applications for insert with check (true);
create policy va_admin_all on public.volunteer_applications for all using (public.is_opportunity_admin(auth.uid()));

-- MENTOR PROFILES (public read, admin write)
drop policy if exists mp_read_all on public.mentor_profiles;
drop policy if exists mp_admin_write on public.mentor_profiles;
create policy mp_read_all on public.mentor_profiles for select using (active = true or public.is_opportunity_admin(auth.uid()));
create policy mp_admin_write on public.mentor_profiles for all using (public.is_opportunity_admin(auth.uid()));

-- NONPROFIT MESSAGES
drop policy if exists nm_read_own on public.nonprofit_messages;
drop policy if exists nm_write_own on public.nonprofit_messages;
drop policy if exists nm_admin_all on public.nonprofit_messages;
create policy nm_read_own on public.nonprofit_messages for select using (sender_id = auth.uid() or recipient_id = auth.uid() or public.is_opportunity_admin(auth.uid()));
create policy nm_write_own on public.nonprofit_messages for insert with check (sender_id = auth.uid());
create policy nm_admin_all on public.nonprofit_messages for all using (public.is_opportunity_admin(auth.uid()));

-- CERTIFICATES
drop policy if exists cert_read_own on public.certificates;
drop policy if exists cert_admin_all on public.certificates;
create policy cert_read_own on public.certificates for select using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy cert_admin_all on public.certificates for all using (public.is_opportunity_admin(auth.uid()));

-- GRADUATE BENEFITS
drop policy if exists gb_read_own on public.graduate_benefits;
drop policy if exists gb_admin_all on public.graduate_benefits;
create policy gb_read_own on public.graduate_benefits for select using (entrepreneur_id = public.get_entrepreneur_id(auth.uid()) or public.is_opportunity_admin(auth.uid()));
create policy gb_admin_all on public.graduate_benefits for all using (public.is_opportunity_admin(auth.uid()));

-- AUDIT LOGS (admin only)
drop policy if exists al_admin_all on public.opportunity_audit_logs;
create policy al_admin_all on public.opportunity_audit_logs for all using (public.is_opportunity_admin(auth.uid()));

-- OPPORTUNITY ADMIN ROLES (admin only)
drop policy if exists oar_admin_all on public.opportunity_admin_roles;
create policy oar_admin_all on public.opportunity_admin_roles for all using (public.is_opportunity_admin(auth.uid()));
