# Database Schema Alignment Checklist

## 🚨 Critical Issues Found

### ❌ Missing Database Fields
The deal submission form sends fields that don't exist in the database:

1. **`expected_install_date`** - Form sends this but deals table doesn't have it
2. **`eligibility_criteria`** - Form sends array but deals table doesn't have it  
3. **`eligibility_details`** - Form sends text but deals table doesn't have it

### ❌ Field Mismatches
1. **`priority`** - Database expects this but we removed it from the form (now nullable)

## ✅ Required Actions

### 1. Run Database Migration
Execute the SQL script in Supabase SQL Editor:
```sql
-- Copy and paste contents of scripts/run-migration.sql
```

### 2. Create Storage Bucket
In Supabase Dashboard > Storage, create bucket:
- **Bucket name**: `deal-attachments`
- **Public**: `false` (private)
- **File size limit**: `10MB`
- **Allowed MIME types**: `application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png,text/plain,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

### 3. Storage Policies
Add RLS policies for deal-attachments bucket:

```sql
-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'deal-attachments' AND 
    auth.role() = 'authenticated'
);

-- Allow users to view their own deal attachments
CREATE POLICY "Allow viewing own deal attachments" ON storage.objects
FOR SELECT USING (
    bucket_id = 'deal-attachments' AND
    auth.uid()::text = (storage.foldername(name))[1]
);
```

## 📋 Database Schema Status

### ✅ Already Correct
- `deals` table structure (mostly)
- `deal_products` table 
- `deal_attachments` table
- `products` table (mostly)
- `product_pricing` table (created by our app)
- RLS policies for core tables

### ⚠️ Needs Updates
- `deals` table: Add 3 new columns
- `products` table: Add category and status columns
- Storage bucket: Create deal-attachments bucket
- Storage policies: Add file access policies

## 🔧 Form Compatibility

### ✅ Form Fields Mapped to Database
- `deal_name` → `deals.deal_name`
- `description` → `deals.description`
- `project_name` → `deals.project_name`
- `expected_close_date` → `deals.expected_close_date`
- `expected_install_date` → `deals.expected_install_date` ⚠️ (needs migration)
- `end_customer_*` → `deals.end_customer_*`
- `eligibility_criteria` → `deals.eligibility_criteria` ⚠️ (needs migration)
- `eligibility_details` → `deals.eligibility_details` ⚠️ (needs migration)
- `supporting_documents` → `deal_attachments` table + storage

### ✅ Product Selection
- Products fetched from `products` table with `product_pricing` joins
- Deal products saved to `deal_products` table
- Pricing calculations work with existing schema

## 🎯 Testing Checklist

After running migrations:

1. **✅ Test Deal Submission**
   - Submit deal with all fields
   - Verify data saves correctly
   - Check file uploads work

2. **✅ Test Product Selection**
   - Add products to deal
   - Verify pricing calculations
   - Check quantity-based pricing

3. **✅ Test Eligibility Section**
   - Select eligibility criteria
   - Add details and files
   - Verify validation works

4. **✅ Test File Uploads**
   - Upload various file types
   - Check file size limits
   - Verify storage permissions

## 🚀 Deployment Steps

1. **Run Migration**: Execute `scripts/run-migration.sql` in Supabase
2. **Create Storage**: Set up `deal-attachments` bucket
3. **Test Form**: Submit a test deal registration
4. **Verify Data**: Check all fields save correctly
5. **Test Files**: Upload and verify file attachments

## 📝 Notes

- The migration is designed to be safe and non-destructive
- Existing data will not be affected
- New fields are nullable to maintain compatibility
- File uploads are optional and won't break the form if storage isn't set up yet
