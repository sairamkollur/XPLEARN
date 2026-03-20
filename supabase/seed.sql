-- Subjects
insert into public.subjects (name, icon, description, color) values
('Python', '🐍', 'Master Python programming', '#3776AB'),
('JavaScript', '⚡', 'Learn modern JavaScript', '#F7DF1E'),
('Data Structures', '🌲', 'Arrays, trees, graphs and more', '#10B981'),
('Machine Learning', '🤖', 'Intro to ML concepts', '#8B5CF6'),
('SQL', '🗄️', 'Database querying', '#F59E0B');

-- Badges
insert into public.badges (name, description, icon, condition_type, condition_value) values
('First Step', 'Complete your first quiz', '🎯', 'quizzes_completed', 1),
('On Fire', 'Reach a 7-day streak', '🔥', 'streak_days', 7),
('XP Hunter', 'Earn 500 XP', '⭐', 'total_xp', 500),
('Level Up', 'Reach level 5', '🚀', 'level', 5),
('Quiz Master', 'Complete 10 quizzes', '👑', 'quizzes_completed', 10);