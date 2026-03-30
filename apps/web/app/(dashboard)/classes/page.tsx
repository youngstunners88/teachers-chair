'use client';

export default function ClassesPage() {
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
          My Classes
        </h1>
        <p className="text-[var(--foreground-muted)]">
          Manage your classes and student groups
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { name: 'Mathematics Grade 5', students: 28, subject: 'Math', color: '#D9A441' },
          { name: 'Science Grade 6', students: 24, subject: 'Science', color: '#7A9E7A' },
          { name: 'English Grade 4', students: 32, subject: 'English', color: '#5B8A8A' },
          { name: 'Create New Class', students: null, subject: null, color: 'transparent', isNew: true },
        ].map((cls, i) => (
          <div 
            key={i} 
            className={`card ${cls.isNew ? 'border-dashed border-2 border-[var(--border)] flex items-center justify-center cursor-pointer hover:border-[var(--primary)]' : ''}`}
            style={!cls.isNew ? { borderTop: `4px solid ${cls.color}` } : undefined}
          >
            {cls.isNew ? (
              <div className="text-center">
                <div className="text-4xl mb-2">+</div>
                <p className="text-[var(--foreground-muted)]">Create New Class</p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-[var(--foreground)]">{cls.name}</h3>
                  <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: `${cls.color}20`, color: cls.color }}>
                    {cls.subject}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-[var(--foreground-muted)]">
                  <span>👥 {cls.students} students</span>
                  <button className="text-[var(--primary)] hover:underline">Manage →</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
