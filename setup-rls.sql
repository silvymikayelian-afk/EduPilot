-- Disable Row Level Security for users table
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Disable Row Level Security for other tables
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE lessons DISABLE ROW LEVEL SECURITY;
ALTER TABLE homework DISABLE ROW LEVEL SECURITY;
