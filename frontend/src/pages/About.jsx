import { Link } from 'react-router-dom';

const TEAM = [
  {
    name: 'Amina Uwase',
    role: 'Founder & CEO',
    bio: 'Started Isoko to give second-hand goods a second life in our neighborhood.',
  },
  {
    name: 'Karim Ndayisenga',
    role: 'Product Lead',
    bio: 'Builds the marketplace so buyers and sellers connect safely and quickly.',
  },
  {
    name: 'Grace Mukunde',
    role: 'Community Lead',
    bio: 'Keeps our community friendly, trusted, and full of great finds.',
  },
];

export default function About() {
  return (
    <div className="wrap narrow section">
      <h1 className="page-title">About Isoko</h1>
      <p className="lead">
        Isoko is a local second-hand marketplace where neighbors buy and sell the things they no longer need —
        phones, furniture, clothes, books, and more. Message the seller directly and close the deal in person.
      </p>

      <section className="about-grid">
        <div className="about-card">
          <h2>Our mission</h2>
          <p>
            We believe good things deserve a second owner. Isoko makes it simple to pass along items that still
            have life in them, while helping sellers earn and buyers save.
          </p>
        </div>
        <div className="about-card">
          <h2>How it works</h2>
          <ol className="about-steps">
            <li>Browse or search for an item near you.</li>
            <li>Message the seller straight from the listing.</li>
            <li>Meet locally, agree on price, and complete the deal.</li>
            <li>Mark the item sold so it disappears from the marketplace.</li>
          </ol>
        </div>
      </section>

      <h2 className="about-meet">Meet the team</h2>
      <div className="team-grid">
        {TEAM.map((member, i) => (
          <div key={i} className="team-card">
            <div className="team-avatar">{member.name.charAt(0)}</div>
            <h3>{member.name}</h3>
            <p className="team-role">{member.role}</p>
            <p className="team-bio">{member.bio}</p>
          </div>
        ))}
      </div>

      <div className="about-cta" style={{ marginTop: '2rem', textAlign: 'center' }}>
        <Link to="/browse" className="btn btn-dark">Start browsing</Link>
        <Link to="/login" className="btn btn-ghost" style={{ marginLeft: '0.75rem' }}>Post an item</Link>
      </div>
    </div>
  );
}
