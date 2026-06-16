// =============================================================
// App Component — the root of the React application
// =============================================================
// Right now this is a bare-bones chat shell — just a header,
// an empty message area, and an input box. No real functionality
// yet. We'll add actual chat features in Phase 3.
// =============================================================

import { useState } from 'react';

export function App() {
  const [input, setInput] = useState('');

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Bella</h1>
        <p style={styles.subtitle}>Student Support Assistant</p>
      </div>

      {/* Message area (empty for now) */}
      <div style={styles.messages}>
        <p style={styles.placeholder}>
          Chat will appear here in Phase 3.
        </p>
      </div>

      {/* Input area */}
      <div style={styles.inputArea}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={styles.input}
        />
        <button style={styles.button} disabled>
          Send
        </button>
      </div>
    </div>
  );
}

// Simple inline styles — we'll move to proper CSS or a UI library later
const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 480,
    margin: '40px auto',
    border: '1px solid #ddd',
    borderRadius: 12,
    fontFamily: 'system-ui, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    height: '80vh',
  },
  header: {
    padding: '16px 20px',
    borderBottom: '1px solid #eee',
    background: '#f8f9fa',
    borderRadius: '12px 12px 0 0',
  },
  title: {
    margin: 0,
    fontSize: 20,
  },
  subtitle: {
    margin: 0,
    fontSize: 13,
    color: '#666',
  },
  messages: {
    flex: 1,
    padding: 20,
    overflowY: 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    color: '#999',
    fontSize: 14,
  },
  inputArea: {
    padding: 12,
    borderTop: '1px solid #eee',
    display: 'flex',
    gap: 8,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: 8,
    fontSize: 14,
    outline: 'none',
  },
  button: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: 8,
    background: '#0066cc',
    color: 'white',
    fontSize: 14,
    cursor: 'pointer',
    opacity: 0.5,
  },
};
