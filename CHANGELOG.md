# Changelog

## [Latest] - 2025-01-14

### Fixed
- **RLS Policy Issue**: Fixed "new row violates row-level security policy for table users" error
  - Updated users table INSERT policy to allow self-registration during signup
  - Resolved chicken-and-egg problem where new users couldn't create their own record
  - Policy now allows: `auth.uid() = id` (self-registration) OR existing admin creating users

### Added
- Comprehensive database schema with 12 tables for deal registration system
- Role-based authentication (site_admin, staff, reseller)
- User approval workflow with status tracking
- Complete profile form for reseller onboarding
- Enhanced middleware with route protection
- Professional status pages (pending approval, rejected, unauthorized)

### Changed
- Updated Supabase site URL to production domain
- Improved sign-up success page with better UX
- Enhanced error handling in profile creation form
