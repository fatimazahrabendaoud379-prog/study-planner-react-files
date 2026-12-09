import React from "react";
import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, CalendarDays, Check, CheckCircle2, Circle, Clock3,
  LayoutDashboard, ListTodo, Plus, Search, Trash2, Target, X
} from 'lucide-react';

const starterTasks = [
  { id: 1, title: 'Réviser les composants React', subject: 'React.js', date: today(), time: '10:00', priority: 'High', done: false },
  { id: 2, title: 'Faire les exercices JavaScript', subject: 'JavaScript', date: today(), time: '14:00', priority: 'Medium', done: false },
  { id: 3, title: 'Lire le cours HTML & CSS', subject: 'Front-end', date: today(), time: '16:30', priority: 'Low', done: true }
];
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
const initialTasks = () => {
  try { const saved = localStorage.getItem('studyflow-tasks'); return saved ? JSON.parse(saved) : starterTasks; }
  catch { return starterTasks; }
};

export default function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeTab, setActiveTab] = useState('Overview');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '', date: today(), time: '09:00', priority: 'Medium' });

  useEffect(() => localStorage.setItem('studyflow-tasks', JSON.stringify(tasks)), [tasks]);

  const completed = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const todayTasks = tasks.filter(t => t.date === today());
  const filteredTasks = useMemo(() => tasks
    .filter(t => (filter === 'All' || (filter === 'Completed' ? t.done : !t.done)))
    .filter(t => `${t.title} ${t.subject}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [tasks, filter, search]);

  function addTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setTasks(old => [{ ...form, id: Date.now(), done: false }, ...old]);
    setForm({ title: '', subject: '', date: today(), time: '09:00', priority: 'Medium' });
    setShowForm(false);
  }
  function toggleTask(id) { setTasks(old => old.map(t => t.id === id ? { ...t, done: !t.done } : t)); }
  function deleteTask(id) { setTasks(old => old.filter(t => t.id !== id)); }

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-icon"><BookOpen size={21}/></span><span>Study<span className="brand-accent">Flow</span></span></a>
        <p className="side-label">MENU</p>
        <button className={`side-link ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => setActiveTab('Overview')}><LayoutDashboard size={18}/> Overview</button>
        <button className={`side-link ${activeTab === 'My Tasks' ? 'active' : ''}`} onClick={() => setActiveTab('My Tasks')}><ListTodo size={18}/> My Tasks</button>
        <button className={`side-link ${activeTab === 'Schedule' ? 'active' : ''}`} onClick={() => setActiveTab('Schedule')}><CalendarDays size={18}/> Schedule</button>
        <div className="sidebar-bottom">
          <div className="focus-card"><div className="focus-icon"><Target size={18}/></div><strong>Stay focused!</strong><p>Small steps every day lead to big results.</p></div>
          <div className="profile"><div className="avatar">S</div><div><strong>Student</strong><span>My workspace</span></div></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><span className="eyebrow">YOUR PERSONAL WORKSPACE</span><h1>{activeTab === 'Overview' ? 'Dashboard' : activeTab}</h1></div>
          <button className="primary-btn" onClick={() => setShowForm(true)}><Plus size={17}/> Add new task</button>
        </header>

        {activeTab === 'Overview' && <>
          <section className="welcome">
            <div><span className="eyebrow light">LET'S MAKE TODAY COUNT</span><h2>Keep learning,<br/><em>keep growing.</em></h2><p>Organize your study sessions and make progress one task at a time.</p></div>
            <div className="welcome-art"><div className="art-circle"><BookOpen size={56}/></div><span className="sparkle one">✦</span><span className="sparkle two">✧</span></div>
          </section>
          <section className="stats">
            <Stat icon={<ListTodo size={19}/>} label="Total tasks" value={tasks.length} tone="purple"/>
            <Stat icon={<CheckCircle2 size={19}/>} label="Completed" value={completed} tone="green"/>
            <Stat icon={<Clock3 size={19}/>} label="Today's tasks" value={todayTasks.length} tone="orange"/>
            <Stat icon={<Target size={19}/>} label="Progress" value={`${progress}%`} tone="blue"/>
          </section>
          <div className="content-grid">
            <section className="panel tasks-panel">
              <div className="panel-heading"><div><h3>My tasks</h3><p>Keep track of what you need to do</p></div><button className="link-btn" onClick={() => setActiveTab('My Tasks')}>View all</button></div>
              <TaskList tasks={filteredTasks.slice(0,5)} toggleTask={toggleTask} deleteTask={deleteTask}/>
            </section>
            <section className="panel progress-panel">
              <div className="panel-heading"><div><h3>Your progress</h3><p>A little progress each day</p></div></div>
              <div className="progress-ring" style={{'--progress': `${progress}%`}}><div><strong>{progress}%</strong><span>completed</span></div></div>
              <p className="progress-caption">{completed} of {tasks.length} tasks completed</p>
              <div className="progress-track"><span style={{width: `${progress}%`}}/></div>
            </section>
          </div>
        </>}

        {activeTab === 'My Tasks' && <section className="panel full-panel">
          <div className="panel-heading"><div><h3>All tasks</h3><p>Manage your study to-do list</p></div></div>
          <div className="task-tools"><label className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks or subjects..."/></label><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Pending</option><option>Completed</option></select></div>
          <TaskList tasks={filteredTasks} toggleTask={toggleTask} deleteTask={deleteTask}/>
        </section>}

        {activeTab === 'Schedule' && <section className="panel full-panel"><div className="panel-heading"><div><h3>Study schedule</h3><p>Your upcoming study sessions, sorted by date and time</p></div></div><TaskList tasks={filteredTasks} toggleTask={toggleTask} deleteTask={deleteTask} showDate/></section>}
      </main>

      {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><form className="modal" onSubmit={addTask} onClick={e=>e.stopPropagation()}>
        <div className="modal-heading"><div><span className="eyebrow">PLAN YOUR DAY</span><h2>Add a new task</h2></div><button type="button" className="close-btn" onClick={() => setShowForm(false)}><X size={20}/></button></div>
        <label>Task title<input required autoFocus value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Revise React hooks"/></label>
        <label>Subject<input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="e.g. React.js"/></label>
        <div className="form-row"><label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Time<input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label></div>
        <label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
        <button className="primary-btn submit-btn" type="submit"><Plus size={17}/> Create task</button>
      </form></div>}
    </div>
  );
}

function Stat({icon,label,value,tone}) {
  return <div className="stat-card"><span className={`stat-icon ${tone}`}>{icon}</span><div><p>{label}</p><strong>{value}</strong></div></div>;
}
function TaskList({tasks,toggleTask,deleteTask,showDate=false}) {
  if (!tasks.length) return <div className="empty"><CheckCircle2 size={28}/><strong>All clear!</strong><span>No tasks found. Add a task to get started.</span></div>;
  return <div className="task-list">{tasks.map(task=><div className={`task-row ${task.done?'is-done':''}`} key={task.id}>
    <button className="check-btn" onClick={()=>toggleTask(task.id)} aria-label="Toggle task">{task.done?<CheckCircle2 size={21}/>:<Circle size={21}/>}</button>
    <div className="task-main"><strong>{task.title}</strong><span>{task.subject || 'General'} {showDate && `· ${task.date}`}</span></div>
    <span className="task-time">{task.time}</span>
    <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
    <button className="delete-btn" onClick={()=>deleteTask(task.id)} aria-label="Delete task"><Trash2 size={16}/></button>
  </div>)}</div>;
}