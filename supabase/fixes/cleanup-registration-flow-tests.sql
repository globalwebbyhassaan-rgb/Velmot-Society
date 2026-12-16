-- ============================================================
-- Optional cleanup for registration-flow tests (run manually only)
-- These exact rows were created during verification. Do not run
-- unless you want to remove them.
-- ============================================================

delete from public.membership_applications
where id in (
  '0c31255a-8190-4acf-81b5-d7b5a2feba0e', -- velmontconfirm1797437847@euploading.com
  'd7c36354-a332-4da6-9033-76bc440a0f6c', -- rpc-null-1797437974@example.com
  'e392590b-f8c0-4f3f-a0e6-a32b82afcaec'  -- redir1796835280@euploading.com
);

-- The auth test user redir1796835280@euploading.com (id
-- cbdc9e76-2018-4e84-b8c4-711decc7543b) can be removed from
-- Authentication -> Users if desired.
