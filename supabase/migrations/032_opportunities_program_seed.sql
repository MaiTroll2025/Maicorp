-- =====================================================================
-- MAI OPPORTUNITIES — 14-Day Program Seed Data
-- Version: 2026.09.08.003
-- =====================================================================

-- Ensure we have the Entrepreneur Readiness Program track
insert into public.program_tracks (name, description, duration_days)
values ('Entrepreneur Readiness Program', '14-day program to transform your business idea into a launch-ready business.', 14)
on conflict do nothing;

-- Create modules for the 14-day program
insert into public.program_modules (track_id, title, description, sort_order)
select id, 'Week 1: Foundation', 'Build the foundation for your business idea.', 1 from public.program_tracks where name = 'Entrepreneur Readiness Program'
union ALL
select id, 'Week 2: Planning & Launch', 'Plan your business and prepare for launch.', 2 from public.program_tracks where name = 'Entrepreneur Readiness Program'
on conflict do nothing;

-- Seed 14 days of lessons
insert into public.program_lessons (module_id, title, content, day_number, lesson_type, estimated_minutes, sort_order)
select m.id, 'Entrepreneur Mindset & Program Orientation', 'Welcome to the MAI Opportunities Entrepreneur Readiness Program. This course will guide you through 14 days of business planning, formation, and launch preparation. Today we focus on developing the right mindset for entrepreneurship and understanding what the program will cover.', 1, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: My Why', 'Write down your personal motivation for starting a business. What drives you? What problem do you want to solve? Submit a 200-word reflection.', 1, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Define Your Business Idea', 'Learn how to refine and articulate your business idea. We cover the difference between a problem and a solution, how to identify market gaps, and how to validate your idea quickly and cheaply.', 2, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Idea Refinement', 'Write a one-paragraph description of your business idea. Focus on the core value you provide to customers.', 2, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Identify the Problem & Solution', 'Every successful business solves a real problem. Learn how to identify the problem your business addresses, define your solution, and articulate the value proposition.', 3, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Problem Statement', 'Write a clear problem statement and solution statement for your business.', 3, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Customer & Market Research', 'Understanding your target market is critical. Learn about primary and secondary research methods, customer interviews, surveys, and how to analyze market data.', 4, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Customer Profile', 'Create a detailed customer avatar for your target market.', 4, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Competition & Competitive Advantage', 'Know your competition. Learn how to identify competitors, analyze their strengths and weaknesses, and define your unique competitive advantage.', 5, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Competitive Analysis', 'Identify 3-5 competitors and write a competitive analysis for your business.', 5, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Business Model', 'Choose the right business model for your venture. Learn about revenue models, cost structures, pricing strategies, and how to create a sustainable business.', 6, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Business Model Canvas', 'Complete a one-page business model canvas for your business.', 6, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Branding & Marketing', 'Develop your brand identity and marketing strategy. Learn about positioning, messaging, marketing channels, and how to reach your target audience effectively.', 7, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Marketing Plan', 'Draft a marketing plan outline including your target channels and key messages.', 7, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Business Operations', 'Plan your business operations. Learn about supply chain, logistics, technology needs, team building, and day-to-day operations management.', 8, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Assignment: Operations Plan', 'Outline your key operational requirements and milestones.', 8, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 1: Foundation'
UNION ALL
select m.id, 'Pricing & Revenue', 'Set your pricing strategy. Learn about cost-based pricing, value-based pricing, competitive pricing, and revenue projection methods.', 9, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Assignment: Pricing Strategy', 'Develop a pricing strategy and revenue projection for your first year.', 9, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Startup Costs & Financial Planning', 'Understand your startup costs and create a financial plan. Learn about fixed and variable costs, break-even analysis, and financial projections.', 10, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Assignment: Financial Projections', 'Create a 12-month financial projection spreadsheet for your business.', 10, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Funding & Financing', 'Explore funding options for your business. Learn about bootstrapping, loans, grants, angel investors, venture capital, and crowdfunding.', 11, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Assignment: Funding Plan', 'Identify 2-3 funding options that fit your business and explain why.', 11, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Complete Your Business Plan', 'Bring everything together. Learn how to compile all sections into a professional business plan that you can present to investors, lenders, and partners.', 12, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Assignment: Final Business Plan', 'Submit your complete business plan for review.', 12, 'ASSIGNMENT', 30, 2 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Prepare Your Business Pitch', 'Learn how to craft and deliver a compelling business pitch. Practice your elevator pitch, prepare for investor meetings, and learn presentation skills.', 13, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Assignment: Elevator Pitch', 'Write and record a 60-second elevator pitch for your business.', 13, 'ASSIGNMENT', 20, 2 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Final Review & Entrepreneur Readiness Assessment', 'Complete your final review and readiness assessment. This is your graduation from the program. Review all materials, complete the final assessment, and prepare for the next phase of your entrepreneurial journey.', 14, 'LESSON', 30, 1 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
UNION ALL
select m.id, 'Final Assessment', 'Complete the final readiness assessment. Answer questions based on the entire 14-day program. A passing score of 70% is required to complete the program.', 14, 'QUIZ', 30, 2 from public.program_modules m where m.title = 'Week 2: Planning & Launch'
on conflict do nothing;
