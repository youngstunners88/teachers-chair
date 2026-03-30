/**
 * Seed Demo Data - Teacher's Command Center v7
 */

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function seed() {
  console.log('🌱 Seeding demo data...\n');

  // Demo teacher
  const { data: teacher, error: teacherError } = await supabase
    .from('profiles')
    .insert({
      id: 'demo-teacher-001',
      email: 'demo@teacher.com',
      full_name: 'Sarah Johnson',
      bio: 'Passionate math teacher with 10 years experience',
      subjects: ['Mathematics', 'Science'],
      grade_levels: ['7-9', '10-12'],
      school: 'Lincoln High School',
      timezone: 'America/New_York',
      preferences: {
        default_live_provider: 'classin',
        content_plugins: {
          canva: true,
          skool: true,
          twinkl: true,
          pinterest: true,
        },
        theme: 'light',
      },
    })
    .select()
    .single();

  if (teacherError) {
    console.error('❌ Teacher seed failed:', teacherError);
    return;
  }

  console.log('✅ Demo teacher created:', teacher.full_name);

  // Demo live class
  const { data: liveClass } = await supabase
    .from('live_classes')
    .insert({
      teacher_id: teacher.id,
      title: 'Algebra Fundamentals - Live Session',
      description: 'Interactive lesson on solving linear equations',
      subject: 'Mathematics',
      grade_level: 'Grade 8',
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      duration: 60,
      provider: 'classin',
      join_url: 'https://classin.com/join/demo-session',
      shareable_link: 'https://classin.com/join/demo-session',
      status: 'scheduled',
      is_public: true,
    })
    .select()
    .single();

  console.log('✅ Demo live class created:', liveClass.title);

  // Demo content items
  const contentItems = [
    {
      teacher_id: teacher.id,
      title: 'Linear Equations Worksheet',
      source: 'twinkl',
      subject: 'Mathematics',
      grade_level: 'Grade 8',
      tags: ['algebra', 'worksheet'],
      url: 'https://twinkl.com/resource/linear-equations',
      is_public: true,
    },
    {
      teacher_id: teacher.id,
      title: 'Interactive Fractions Lesson',
      source: 'canva',
      subject: 'Mathematics',
      grade_level: 'Grade 5',
      tags: ['fractions', 'interactive'],
      url: 'https://canva.com/design/fractions-lesson',
      is_public: true,
    },
    {
      teacher_id: teacher.id,
      title: 'Science Lab Safety Poster',
      source: 'pinterest',
      subject: 'Science',
      grade_level: 'All Grades',
      tags: ['safety', 'poster'],
      url: 'https://pinterest.com/pin/lab-safety',
      is_public: false,
    },
  ];

  const { data: content } = await supabase
    .from('content_items')
    .insert(contentItems)
    .select();

  console.log('✅ Demo content created:', content.length, 'items');

  console.log('\n🎉 Demo data seeded successfully!');
  console.log('\nLogin with:');
  console.log('  Email: demo@teacher.com');
  console.log('  (Use magic link or set password in Supabase)');
}

seed().catch(console.error);
