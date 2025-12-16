import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user, isPremium } = useAuth();

  if (!user) {
    return (
      <div style={styles.container}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Dashboard</h1>
        <p>Welcome back, {user.name}!</p>
      </div>

      <div style={styles.section}>
        <h2>Account Information</h2>
        <div style={styles.card}>
          <div style={styles.info}>
            <span style={styles.label}>Email:</span>
            <span>{user.email}</span>
          </div>
          <div style={styles.info}>
            <span style={styles.label}>Member since:</span>
            <span>{new Date(user.created_at!).toLocaleDateString()}</span>
          </div>
          <div style={styles.info}>
            <span style={styles.label}>Current tier:</span>
            <span style={isPremium ? styles.premiumText : styles.freeText}>
              {isPremium ? '🌟 Premium' : '🆓 Free'}
            </span>
          </div>
        </div>

        {!isPremium && (
          <div style={styles.upgradeSection}>
            <h3>Upgrade to Premium</h3>
            <p>Get access to exclusive content and features</p>
            <Link to="/upgrade" style={styles.upgradeButton}>
              Upgrade Now - $9.99/month
            </Link>
          </div>
        )}

        {isPremium && (
          <div style={styles.premiumSection}>
            <h3>🌟 Premium Benefits</h3>
            <ul style={styles.benefits}>
              <li>✅ Access to premium articles</li>
              <li>✅ Premium comment sections</li>
              <li>✅ Early access to new features</li>
              <li>✅ Priority support</li>
            </ul>
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h2>Quick Actions</h2>
        <div style={styles.actions}>
          <Link to="/create-blog" style={styles.actionButton}>
            Create New Blog Post
          </Link>
          <Link to="/" style={styles.actionButton}>
            Browse All Blogs
          </Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem 1rem'
  },
  header: {
    marginBottom: '2rem',
    textAlign: 'center' as const
  },
  section: {
    marginBottom: '2rem'
  },
  card: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '1rem'
  },
  info: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem 0',
    borderBottom: '1px solid #ecf0f1'
  },
  label: {
    fontWeight: '600',
    color: '#2c3e50'
  },
  premiumText: {
    color: '#f39c12',
    fontWeight: 'bold'
  },
  freeText: {
    color: '#7f8c8d',
    fontWeight: 'bold'
  },
  upgradeSection: {
    backgroundColor: '#fff3cd',
    border: '1px solid #ffeaa7',
    borderRadius: '8px',
    padding: '1.5rem',
    textAlign: 'center' as const
  },
  premiumSection: {
    backgroundColor: '#d4edda',
    border: '1px solid #c3e6cb',
    borderRadius: '8px',
    padding: '1.5rem'
  },
  upgradeButton: {
    display: 'inline-block',
    backgroundColor: '#e74c3c',
    color: 'white',
    textDecoration: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    fontWeight: '500',
    marginTop: '1rem'
  },
  benefits: {
    listStyle: 'none',
    padding: 0,
    margin: 0
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap' as const
  },
  actionButton: {
    backgroundColor: '#3498db',
    color: 'white',
    textDecoration: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    fontWeight: '500'
  }
};

export default Dashboard;
