export default function Home() {
  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Form Builder</h1>
      <p style={{ marginTop: '1rem', color: '#6B7280' }}>
        A YAML-based form builder with Supabase backend.
      </p>
      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Available Forms</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ marginTop: '0.5rem' }}>
            <a href="/forms/waitlist" style={{ color: '#4F46E5', textDecoration: 'underline' }}>
              Waitlist Form
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}
