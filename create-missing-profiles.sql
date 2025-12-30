-- Insert profiles for all existing users who don't have one
INSERT INTO profiles (user_id, bio, avatar_url, grade_level, subject)
SELECT 
  u.id,
  '',
  'https://via.placeholder.com/100',
  CASE WHEN u.role = 'Student' THEN '' ELSE NULL END,
  CASE WHEN u.role = 'Teacher' THEN '' ELSE NULL END
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM profiles p WHERE p.user_id = u.id
);
