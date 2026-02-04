const { useEffect, useMemo, useState } = React;

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'same-origin',
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    throw error;
  }
  return data;
};

const NavButton = ({ label, value, activeView, onClick }) => (
  <button
    className={activeView === value ? 'nav-button active' : 'nav-button'}
    onClick={() => onClick(value)}
    type="button"
  >
    {label}
  </button>
);

const LoginView = ({ onLogin, status }) => {
  const [sapid, setSapid] = useState('');
  const [password, setPassword] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    onLogin({ sapid, password });
  };

  return (
    <div className="card">
      <h2>Login</h2>
      <form onSubmit={submit} className="form-grid">
        <label>
          SAP ID
          <input value={sapid} onChange={(event) => setSapid(event.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button type="submit">Sign in</button>
      </form>
      {status && <p className="status">{status}</p>}
    </div>
  );
};

const HomeView = ({ user, info }) => (
  <div className="card">
    <h2>Welcome back {user?.name || 'User'}</h2>
    {info ? (
      <ul>
        <li><strong>Name:</strong> {info.name}</li>
        <li><strong>Role:</strong> {info.role}</li>
        <li><strong>Department:</strong> {info.dept_id}</li>
      </ul>
    ) : (
      <p>Loading profile...</p>
    )}
  </div>
);

const ComplaintView = ({ data, onAdd }) => {
  const [complaint, setComplaint] = useState('');
  const [explain, setExplain] = useState('');

  const submit = (event) => {
    event.preventDefault();
    onAdd({ Complaint: complaint, explain });
  };

  return (
    <div className="stack">
      <div className="card">
        <h2>Create complaint</h2>
        <form onSubmit={submit} className="form-grid">
          <label>
            Complaint type
            <select value={complaint} onChange={(event) => setComplaint(event.target.value)} required>
              <option value="">Select a complaint</option>
              {(data?.complaintOptions || []).map((item) => (
                <option key={item.id} value={item.id}>{item.complaint}</option>
              ))}
            </select>
          </label>
          <label>
            Details
            <textarea value={explain} onChange={(event) => setExplain(event.target.value)} required />
          </label>
          <button type="submit">Submit complaint</button>
        </form>
      </div>
      <div className="card">
        <h2>Your complaints</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Complaint</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {(data?.complaints || []).map((row) => (
              <tr key={row.complaint_id}>
                <td>{row.complaint_id}</td>
                <td>{row.issue_detail}</td>
                <td>{row.status}</td>
                <td>{row.formatted_created_dt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SolverView = ({ data, onSolve, onReview }) => (
  <div className="card">
    <h2>Solver queue</h2>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Issue</th>
          <th>Raised by</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {(data?.complaints || []).map((row) => (
          <tr key={row.complaint_id}>
            <td>{row.complaint_id}</td>
            <td>{row.issue_detail}</td>
            <td>{row.name}</td>
            <td>{row.formatted_created_dt}</td>
            <td>
              <button type="button" onClick={() => onSolve(row.complaint_id)}>Mark solved</button>
              <button type="button" onClick={() => onReview(row.complaint_id)}>Add review</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const HistoryView = ({ data }) => (
  <div className="card">
    <h2>Complaint history</h2>
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Complaint</th>
          <th>Status</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>
        {(data?.complaints || []).map((row) => (
          <tr key={row.complaint_id}>
            <td>{row.complaint_id}</td>
            <td>{row.issue_detail}</td>
            <td>{row.status}</td>
            <td>{row.formatted_created_dt}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const SignupView = ({ data, onSubmit }) => {
  const [form, setForm] = useState({ sapid: '', name: '', password: '', role: '', dept: '', section: '' });

  const departments = data?.departments || [];

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="card">
      <h2>Sign up new user</h2>
      <form onSubmit={submit} className="form-grid">
        <label>
          SAP ID
          <input value={form.sapid} onChange={(event) => update('sapid', event.target.value)} required />
        </label>
        <label>
          Name
          <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(event) => update('password', event.target.value)} required />
        </label>
        <label>
          Role
          <input value={form.role} onChange={(event) => update('role', event.target.value)} required />
        </label>
        <label>
          Department
          <select value={form.dept} onChange={(event) => update('dept', event.target.value)} required>
            <option value="">Select department</option>
            {departments.map((dept) => (
              <option key={dept.dept_id} value={dept.dept_id}>{dept.dept_name}</option>
            ))}
          </select>
        </label>
        <label>
          Section name
          <input value={form.section} onChange={(event) => update('section', event.target.value)} required />
        </label>
        <button type="submit">Create user</button>
      </form>
    </div>
  );
};

const App = () => {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('home');
  const [status, setStatus] = useState('');
  const [data, setData] = useState({});

  const loadSession = async () => {
    try {
      const session = await fetchJson('/api/session');
      setUser(session);
    } catch (error) {
      setUser(null);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  useEffect(() => {
    if (!user) {
      setView('login');
      return;
    }

    const loadData = async () => {
      try {
        if (view === 'home') {
          setData(await fetchJson('/api/home'));
        }
        if (view === 'complaint') {
          setData(await fetchJson('/api/complaint'));
        }
        if (view === 'solver') {
          setData(await fetchJson('/api/solver'));
        }
        if (view === 'history') {
          setData(await fetchJson('/api/history'));
        }
        if (view === 'signup') {
          setData(await fetchJson('/api/sign'));
        }
      } catch (error) {
        setStatus(error.message);
      }
    };

    loadData();
  }, [user, view]);

  const handleLogin = async ({ sapid, password }) => {
    setStatus('');
    try {
      const result = await fetchJson('/api/login', {
        method: 'POST',
        body: JSON.stringify({ name: sapid, password })
      });
      setUser(result.user);
      setView('home');
    } catch (error) {
      setStatus(error.message);
    }
  };

  const handleLogout = async () => {
    await fetchJson('/api/logout', { method: 'POST' });
    setUser(null);
    setView('login');
  };

  const handleComplaintAdd = async (payload) => {
    await fetchJson('/api/complaint/add_complaint', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setData(await fetchJson('/api/complaint'));
  };

  const handleSolverAction = async (complaintId) => {
    await fetchJson(`/api/solver/edit/${complaintId}`, { method: 'POST', body: JSON.stringify({}) });
    setData(await fetchJson('/api/solver'));
  };

  const handleSolverReview = async (complaintId) => {
    const review = prompt('Add a review note');
    if (!review) return;
    await fetchJson(`/api/solver/review/${complaintId}`, {
      method: 'POST',
      body: JSON.stringify({ view: review })
    });
    setData(await fetchJson('/api/solver'));
  };

  const handleSignup = async (payload) => {
    await fetchJson('/api/sign/fetch', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setStatus('User created successfully.');
  };

  const header = useMemo(() => (
    <header>
      <div>
        <h1>Complaint Portal</h1>
        <p className="subtitle">React frontend with Postgres backend</p>
      </div>
      {user && (
        <div className="user-info">
          <span>{user.name}</span>
          <button type="button" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  ), [user]);

  return (
    <div className="container">
      {header}
      {user && (
        <nav>
          <NavButton label="Home" value="home" activeView={view} onClick={setView} />
          <NavButton label="Complaints" value="complaint" activeView={view} onClick={setView} />
          <NavButton label="Solver" value="solver" activeView={view} onClick={setView} />
          <NavButton label="History" value="history" activeView={view} onClick={setView} />
          <NavButton label="Sign up" value="signup" activeView={view} onClick={setView} />
        </nav>
      )}

      <main>
        {view === 'login' && <LoginView onLogin={handleLogin} status={status} />}
        {view === 'home' && <HomeView user={user} info={data} />}
        {view === 'complaint' && <ComplaintView data={data} onAdd={handleComplaintAdd} />}
        {view === 'solver' && (
          <SolverView data={data} onSolve={handleSolverAction} onReview={handleSolverReview} />
        )}
        {view === 'history' && <HistoryView data={data} />}
        {view === 'signup' && <SignupView data={data} onSubmit={handleSignup} />}
        {status && view !== 'login' && <p className="status">{status}</p>}
      </main>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
